(function (global) {
  'use strict';

  const synth = 'speechSynthesis' in global ? global.speechSynthesis : null;
  const VOICE_PREF_KEY = 'doc_vui_voice_pref_v1';

  let cachedVoices = [];
  let voicePref = 'auto'; // 'auto' | 'system-default' | <voiceURI>
  let currentRate = 0.7;
  let activeUtterance = null;
  let karaokeTimer = null;
  let isPlayingKaraoke = false;
  let sharedAudioCtx = null;
  let lastDiag = 'Tap Test to check audio';

  try {
    voicePref = global.localStorage.getItem(VOICE_PREF_KEY) || 'auto';
  } catch (_) {}

  // Request playback audio session on iOS 17+ / iOS 26+ without conflicting HTMLAudio elements
  function configureAudioSession() {
    try {
      if (global.navigator && global.navigator.audioSession) {
        global.navigator.audioSession.type = 'playback';
      }
    } catch (_) {}
  }

  configureAudioSession();

  function getFreshVietnameseVoices() {
    if (!synth) return [];
    const list = synth.getVoices() || [];
    if (list.length > 0) cachedVoices = list;
    const source = list.length > 0 ? list : cachedVoices;
    return source.filter((v) => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return lang.startsWith('vi') || name.includes('vietnam') || name.includes('linh');
    });
  }

  function pickFreshVietnameseVoice() {
    const viVoices = getFreshVietnameseVoices();
    if (viVoices.length === 0) return null;

    if (voicePref === 'system-default') {
      return null;
    }

    if (voicePref && voicePref !== 'auto') {
      const exact = viVoices.find((v) => v.voiceURI === voicePref || v.name === voicePref);
      if (exact) return exact;
    }

    // 1. Prefer Apple's Southern Vietnamese "Linh" (Enhanced/Premium first, then standard Linh)
    const linhEnhanced = viVoices.find(
      (v) => /linh/i.test(v.name) && /(enhanced|premium)/i.test(v.name)
    );
    if (linhEnhanced) return linhEnhanced;

    const linh = viVoices.find((v) => /linh/i.test(v.name));
    if (linh) return linh;

    // 2. Prefer Google Tiếng Việt (Android / Chrome)
    const googleVi = viVoices.find((v) => /google/i.test(v.name));
    if (googleVi) return googleVi;

    // 3. Any vi-VN voice
    const viVN = viVoices.find((v) => /vi[-_]vn/i.test(v.lang));
    return viVN || viVoices[0];
  }

  if (synth) {
    getFreshVietnameseVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', getFreshVietnameseVoices);
    } else {
      synth.onvoiceschanged = getFreshVietnameseVoices;
    }
  }

  function setVoicePref(pref) {
    voicePref = pref || 'auto';
    try {
      global.localStorage.setItem(VOICE_PREF_KEY, voicePref);
    } catch (_) {}
  }

  function getVoicePref() {
    return voicePref;
  }

  function setRate(rate) {
    currentRate = rate === 1.0 ? 1.0 : 0.7;
  }

  function getRate() {
    return currentRate;
  }

  function getVoiceStatus() {
    if (!synth) {
      return {
        supported: false,
        voiceName: 'Speech API unavailable',
        isLinh: false,
        hasVietnamese: false,
        viVoices: [],
        voicePref,
        lastDiag
      };
    }
    const viVoices = getFreshVietnameseVoices();
    const chosen = pickFreshVietnameseVoice();

    if (voicePref === 'system-default') {
      return {
        supported: true,
        voiceName: `System Default (vi-VN) · ${viVoices.length} vi voices`,
        isLinh: false,
        hasVietnamese: viVoices.length > 0,
        viVoices,
        voicePref,
        lastDiag
      };
    }

    if (!chosen) {
      return {
        supported: true,
        voiceName: 'System default (vi-VN)',
        isLinh: false,
        hasVietnamese: false,
        viVoices,
        voicePref,
        lastDiag
      };
    }
    return {
      supported: true,
      voiceName: `${chosen.name} (${chosen.lang})`,
      isLinh: /linh/i.test(chosen.name),
      hasVietnamese: true,
      viVoices,
      voicePref,
      lastDiag
    };
  }

  function cancelIfBusy() {
    if (!synth) return;
    try {
      // Only cancel when actually speaking/pending — calling cancel() when idle can silence iOS WebKit
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
      if (synth.paused) {
        synth.resume();
      }
    } catch (_) {}
  }

  function stop() {
    isPlayingKaraoke = false;
    if (karaokeTimer) {
      clearTimeout(karaokeTimer);
      karaokeTimer = null;
    }
    cancelIfBusy();
    activeUtterance = null;
  }

  function buildUtterance(text, rate, useVoiceObj) {
    const safeText = String(text || '').replace(/[<>]/g, '').trim();
    const utter = new SpeechSynthesisUtterance(safeText);
    utter.lang = 'vi-VN';
    utter.rate = typeof rate === 'number' ? rate : currentRate;
    utter.pitch = 1.0;
    utter.volume = 1.0;
    if (useVoiceObj) {
      utter.voice = useVoiceObj;
    }
    return utter;
  }

  function speak(text, options) {
    const opts = options || {};
    configureAudioSession();

    isPlayingKaraoke = false;
    if (karaokeTimer) {
      clearTimeout(karaokeTimer);
      karaokeTimer = null;
    }
    cancelIfBusy();

    if (!synth || !text) {
      if (opts.onEnd) opts.onEnd();
      return false;
    }

    const rate = typeof opts.rate === 'number' ? opts.rate : currentRate;
    const primaryVoice = voicePref === 'system-default' ? null : pickFreshVietnameseVoice();

    function attemptSpeak(voiceToUse, allowFallback) {
      const utter = buildUtterance(text, rate, voiceToUse);
      activeUtterance = utter;
      let started = false;
      let settled = false;
      let startWatchdog = null;

      const finish = (diagMsg) => {
        if (settled) return;
        settled = true;
        if (startWatchdog) clearTimeout(startWatchdog);
        lastDiag = diagMsg;
        if (activeUtterance === utter) activeUtterance = null;
        if (opts.onStatus) opts.onStatus(diagMsg);
        if (opts.onEnd) opts.onEnd();
      };

      utter.onstart = () => {
        started = true;
        if (startWatchdog) clearTimeout(startWatchdog);
        lastDiag = voiceToUse ? `Speaking: ${voiceToUse.name}` : 'Speaking: vi-VN default';
        if (opts.onStatus) opts.onStatus(lastDiag);
      };

      utter.onend = () => {
        finish(started ? 'Played ✓ (onstart + onend)' : 'Ended immediately (no audio started)');
      };

      utter.onerror = (ev) => {
        const errCode = ev && ev.error ? ev.error : 'unknown';
        if (allowFallback && voiceToUse && errCode !== 'canceled' && errCode !== 'interrupted') {
          if (startWatchdog) clearTimeout(startWatchdog);
          settled = true;
          lastDiag = `Voice error (${errCode}), trying vi-VN default…`;
          if (opts.onStatus) opts.onStatus(lastDiag);
          attemptSpeak(null, false);
          return;
        }
        finish(errCode === 'canceled' || errCode === 'interrupted' ? 'Stopped' : `Speech error: ${errCode}`);
      };

      if (allowFallback && voiceToUse) {
        startWatchdog = setTimeout(() => {
          if (!started && !settled && activeUtterance === utter) {
            try {
              synth.cancel();
            } catch (_) {}
            settled = true;
            lastDiag = 'No onstart — retrying vi-VN default…';
            if (opts.onStatus) opts.onStatus(lastDiag);
            attemptSpeak(null, false);
          }
        }, 900);
      }

      try {
        if (synth.paused) synth.resume();
        synth.speak(utter);
        return true;
      } catch (err) {
        finish(`Exception: ${err && err.message ? err.message : 'speak failed'}`);
        return false;
      }
    }

    return attemptSpeak(primaryVoice, Boolean(primaryVoice));
  }

  function speakKaraokeSentences(sentences, callbacks) {
    configureAudioSession();
    stop();
    if (!sentences || !sentences.length) return;

    isPlayingKaraoke = true;
    const onHighlight = callbacks.onHighlight || function () {};
    const onSentenceChange = callbacks.onSentenceChange || function () {};
    const onComplete = callbacks.onComplete || function () {};
    const startSentenceIdx = callbacks.startSentenceIdx || 0;

    function playSentence(sIdx) {
      if (!isPlayingKaraoke || sIdx >= sentences.length) {
        isPlayingKaraoke = false;
        onHighlight(-1, -1);
        onComplete();
        return;
      }

      onSentenceChange(sIdx);
      const sentence = sentences[sIdx];
      const tokens = sentence.vi.split(/\s+/).filter(Boolean);

      const ranges = [];
      let cursor = 0;
      tokens.forEach((tok, idx) => {
        const pos = sentence.vi.indexOf(tok, cursor);
        const start = pos >= 0 ? pos : cursor;
        const end = start + tok.length;
        ranges.push({ idx, start, end, tok });
        cursor = end;
      });

      let usedNativeBoundary = false;
      let fallbackIdx = 0;
      const baseMsPerWord = currentRate <= 0.75 ? 520 : 340;

      function stepFallback() {
        if (!isPlayingKaraoke || usedNativeBoundary) return;
        if (fallbackIdx >= tokens.length) return;
        const tok = tokens[fallbackIdx];
        onHighlight(sIdx, fallbackIdx);
        let delay = baseMsPerWord;
        if (tok.length >= 6) delay += 80;
        if (/[,;:]/.test(tok)) delay += 220;
        if (/[.!?]/.test(tok)) delay += 320;
        fallbackIdx++;
        if (fallbackIdx < tokens.length) {
          karaokeTimer = setTimeout(stepFallback, delay);
        }
      }

      if (!synth) {
        stepFallback();
        const totalEst = tokens.length * baseMsPerWord + 500;
        karaokeTimer = setTimeout(() => playSentence(sIdx + 1), totalEst);
        return;
      }

      const useVoice = voicePref === 'system-default' ? null : pickFreshVietnameseVoice();
      const utter = buildUtterance(sentence.vi, currentRate, useVoice);
      activeUtterance = utter;

      utter.onstart = () => {
        if (!isPlayingKaraoke) return;
        stepFallback();
      };

      utter.onboundary = (ev) => {
        if (!isPlayingKaraoke) return;
        if (typeof ev.charIndex === 'number') {
          usedNativeBoundary = true;
          if (karaokeTimer) {
            clearTimeout(karaokeTimer);
            karaokeTimer = null;
          }
          const match =
            ranges.find((r) => ev.charIndex >= r.start && ev.charIndex <= r.end) ||
            ranges.find((r) => r.start >= ev.charIndex);
          if (match) {
            onHighlight(sIdx, match.idx);
          }
        }
      };

      let finished = false;
      const advance = () => {
        if (finished) return;
        finished = true;
        if (karaokeTimer) {
          clearTimeout(karaokeTimer);
          karaokeTimer = null;
        }
        if (!isPlayingKaraoke) return;
        karaokeTimer = setTimeout(() => playSentence(sIdx + 1), 280);
      };

      utter.onend = advance;
      utter.onerror = advance;

      karaokeTimer = setTimeout(() => {
        if (isPlayingKaraoke && fallbackIdx === 0 && !usedNativeBoundary) {
          stepFallback();
        }
      }, 280);

      try {
        if (synth.paused) synth.resume();
        synth.speak(utter);
      } catch (_) {
        advance();
      }
    }

    playSentence(startSentenceIdx);
  }

  function playChime(type) {
    try {
      configureAudioSession();
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
      const ctx = sharedAudioCtx;
      const now = ctx.currentTime;
      const notes =
        type === 'celebrate'
          ? [523.25, 659.25, 783.99, 1046.5]
          : type === 'beep'
          ? [660, 880]
          : [587.33, 880];

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.3);
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  global.DocVui = global.DocVui || {};
  global.DocVui.Audio = {
    speak,
    stop,
    setRate,
    getRate,
    setVoicePref,
    getVoicePref,
    getVoiceStatus,
    speakKaraokeSentences,
    playChime,
    isPlaying: () => isPlayingKaraoke
  };
})(window);
