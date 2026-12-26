(function (global) {
  'use strict';

  const synth = 'speechSynthesis' in global ? global.speechSynthesis : null;
  const VOICE_PREF_KEY = 'doc_vui_voice_pref_v1';

  // Tiny 44-byte silent PCM WAV (data URI) to switch iOS AVAudioSession to playback
  const SILENT_WAV_DATA_URI =
    'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  let cachedVoices = [];
  let selectedVoice = null;
  let voicePref = 'auto'; // 'auto' | 'system-default' | <voiceURI>
  let currentRate = 0.7;
  let activeUtterance = null;
  let karaokeTimer = null;
  let isPlayingKaraoke = false;
  let sharedAudioCtx = null;
  let silentAudioEl = null;
  let sessionUnlocked = false;
  let lastDiag = 'Idle';

  try {
    voicePref = global.localStorage.getItem(VOICE_PREF_KEY) || 'auto';
  } catch (_) {}

  // Request playback audio session on iOS 17+ / iOS 26+ so audio works even with Silent Mode
  function configureAudioSession() {
    try {
      if (global.navigator && global.navigator.audioSession) {
        global.navigator.audioSession.type = 'playback';
      }
    } catch (_) {}
  }

  function unlockIOSAudio() {
    configureAudioSession();
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (AudioCtx) {
        if (!sharedAudioCtx) {
          sharedAudioCtx = new AudioCtx();
        }
        if (sharedAudioCtx.state === 'suspended') {
          sharedAudioCtx.resume().catch(() => {});
        }
        if (!sessionUnlocked) {
          const buf = sharedAudioCtx.createBuffer(1, 1, 22050);
          const src = sharedAudioCtx.createBufferSource();
          src.buffer = buf;
          src.connect(sharedAudioCtx.destination);
          src.start(0);
        }
      }
    } catch (_) {}

    if (!sessionUnlocked) {
      try {
        if (!silentAudioEl) {
          silentAudioEl = new global.Audio(SILENT_WAV_DATA_URI);
          silentAudioEl.setAttribute('playsinline', '');
          silentAudioEl.volume = 0.01;
        }
        const p = silentAudioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
      sessionUnlocked = true;
    }
  }

  // Prime audio session on the first real user touch/click anywhere in the app
  if (typeof global.addEventListener === 'function') {
    const firstGestureUnlock = () => {
      unlockIOSAudio();
      loadVoices();
    };
    global.addEventListener('touchstart', firstGestureUnlock, { passive: true, once: true });
    global.addEventListener('click', firstGestureUnlock, { passive: true, once: true });
  }

  function getVietnameseVoices() {
    const all = synth ? synth.getVoices() || [] : [];
    if (all.length > 0) cachedVoices = all;
    return cachedVoices.filter((v) => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return lang.startsWith('vi') || name.includes('vietnam') || name.includes('linh');
    });
  }

  function pickBestVietnameseVoice(viVoices) {
    if (!viVoices || viVoices.length === 0) return null;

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

  function loadVoices() {
    if (!synth) return [];
    const viVoices = getVietnameseVoices();
    selectedVoice = pickBestVietnameseVoice(viVoices);
    return cachedVoices;
  }

  if (synth) {
    configureAudioSession();
    loadVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    } else {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function setVoicePref(pref) {
    voicePref = pref || 'auto';
    try {
      global.localStorage.setItem(VOICE_PREF_KEY, voicePref);
    } catch (_) {}
    loadVoices();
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
    const viVoices = getVietnameseVoices();
    selectedVoice = pickBestVietnameseVoice(viVoices);

    if (voicePref === 'system-default') {
      return {
        supported: true,
        voiceName: 'iOS / System Default (vi-VN)',
        isLinh: false,
        hasVietnamese: viVoices.length > 0,
        viVoices,
        voicePref,
        lastDiag
      };
    }

    if (!selectedVoice) {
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
      voiceName: `${selectedVoice.name} (${selectedVoice.lang})`,
      isLinh: /linh/i.test(selectedVoice.name),
      hasVietnamese: true,
      viVoices,
      voicePref,
      lastDiag
    };
  }

  function cancelIfBusy() {
    if (!synth) return;
    try {
      // On iOS Safari/PWA, calling cancel() when idle can silence the next speak() call.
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
    // Strip angle brackets that can trigger an iOS 26 Apple TTS freeze bug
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
    unlockIOSAudio();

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

    loadVoices();
    const rate = typeof opts.rate === 'number' ? opts.rate : currentRate;
    const primaryVoice = voicePref === 'system-default' ? null : selectedVoice;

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
        lastDiag = voiceToUse ? `Speaking (${voiceToUse.name})` : 'Speaking (vi-VN default)';
        if (opts.onStatus) opts.onStatus(lastDiag);
      };

      utter.onend = () => {
        finish('Played ✓');
      };

      utter.onerror = (ev) => {
        const errCode = ev && ev.error ? ev.error : 'unknown';
        // If explicit voice failed on iOS, automatically retry once using lang-only default
        if (allowFallback && voiceToUse && errCode !== 'canceled' && errCode !== 'interrupted') {
          if (startWatchdog) clearTimeout(startWatchdog);
          settled = true;
          lastDiag = `Voice fallback (${errCode})…`;
          if (opts.onStatus) opts.onStatus(lastDiag);
          attemptSpeak(null, false);
          return;
        }
        finish(errCode === 'canceled' || errCode === 'interrupted' ? 'Stopped' : `Error: ${errCode}`);
      };

      // If an explicit iOS voice hangs without starting, retry once with lang='vi-VN' only
      if (allowFallback && voiceToUse) {
        startWatchdog = setTimeout(() => {
          if (!started && !settled && activeUtterance === utter) {
            try {
              synth.cancel();
            } catch (_) {}
            settled = true;
            lastDiag = 'Retrying default vi-VN voice…';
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
        finish(`Error: ${err && err.message ? err.message : 'speak failed'}`);
        return false;
      }
    }

    return attemptSpeak(primaryVoice, Boolean(primaryVoice));
  }

  /**
   * Speaks a passage sentence-by-sentence with smooth karaoke word highlighting.
   * Uses native Web Speech `onboundary` when available, paired with a calibrated
   * timer fallback so Android Chrome & iOS Safari always highlight every word smoothly.
   */
  function speakKaraokeSentences(sentences, callbacks) {
    unlockIOSAudio();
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

      // Compute char ranges for native boundary mapping
      const ranges = [];
      let cursor = 0;
      tokens.forEach((tok, idx) => {
        const pos = sentence.vi.indexOf(tok, cursor);
        const start = pos >= 0 ? pos : cursor;
        const end = start + tok.length;
        ranges.push({ idx, start, end, tok });
        cursor = end;
      });

      // Fallback calibrated highlight schedule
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

      loadVoices();
      const useVoice = voicePref === 'system-default' ? null : selectedVoice;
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

      // Safety kick in case a browser doesn't fire onstart immediately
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

  // Gentle tactile success chime via shared singleton AudioContext
  function playChime(type) {
    try {
      unlockIOSAudio();
      if (!sharedAudioCtx) return;
      const ctx = sharedAudioCtx;
      const now = ctx.currentTime;
      const notes = type === 'celebrate' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.3);
      });
    } catch (_) {}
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
    unlockIOSAudio,
    isPlaying: () => isPlayingKaraoke
  };
})(window);
