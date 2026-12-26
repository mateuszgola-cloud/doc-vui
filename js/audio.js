(function (global) {
  'use strict';

  const synth = 'speechSynthesis' in global ? global.speechSynthesis : null;
  let cachedVoices = [];
  let selectedVoice = null;
  let currentRate = 0.7;
  let activeUtterance = null;
  let karaokeTimer = null;
  let isPlayingKaraoke = false;

  function loadVoices() {
    if (!synth) return [];
    const list = synth.getVoices() || [];
    if (list.length > 0) {
      cachedVoices = list;
      selectedVoice = pickBestVietnameseVoice(list);
    }
    return cachedVoices;
  }

  function pickBestVietnameseVoice(voices) {
    const viVoices = voices.filter((v) => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return lang.startsWith('vi') || name.includes('vietnam') || name.includes('linh');
    });
    if (viVoices.length === 0) return null;

    // 1. Prefer Apple's Southern Vietnamese "Linh" (Enhanced/Premium first)
    const linhEnhanced = viVoices.find(
      (v) => /linh/i.test(v.name) && /(enhanced|premium|siri)/i.test(v.name)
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
    loadVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    } else {
      synth.onvoiceschanged = loadVoices;
    }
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
        hasVietnamese: false
      };
    }
    loadVoices();
    if (!selectedVoice) {
      return {
        supported: true,
        voiceName: 'System default (vi-VN)',
        isLinh: false,
        hasVietnamese: false
      };
    }
    return {
      supported: true,
      voiceName: `${selectedVoice.name} (${selectedVoice.lang})`,
      isLinh: /linh/i.test(selectedVoice.name),
      hasVietnamese: true
    };
  }

  function stop() {
    isPlayingKaraoke = false;
    if (karaokeTimer) {
      clearTimeout(karaokeTimer);
      karaokeTimer = null;
    }
    if (synth) {
      try {
        synth.cancel();
      } catch (_) {}
    }
    activeUtterance = null;
  }

  function speak(text, options) {
    const opts = options || {};
    stop();
    if (!synth || !text) {
      if (opts.onEnd) opts.onEnd();
      return false;
    }

    loadVoices();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = typeof opts.rate === 'number' ? opts.rate : currentRate;
    utter.pitch = 1.0;
    if (selectedVoice) {
      utter.voice = selectedVoice;
    }

    activeUtterance = utter;
    utter.onend = () => {
      if (activeUtterance === utter) activeUtterance = null;
      if (opts.onEnd) opts.onEnd();
    };
    utter.onerror = () => {
      if (activeUtterance === utter) activeUtterance = null;
      if (opts.onEnd) opts.onEnd();
    };

    try {
      synth.speak(utter);
      return true;
    } catch (_) {
      if (opts.onEnd) opts.onEnd();
      return false;
    }
  }

  /**
   * Speaks a passage sentence-by-sentence with smooth karaoke word highlighting.
   * Uses native Web Speech `onboundary` when available, paired with a calibrated
   * timer fallback so Android Chrome & iOS Safari always highlight every word smoothly.
   */
  function speakKaraokeSentences(sentences, callbacks) {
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
        // Pure timer fallback if speechSynthesis unavailable
        stepFallback();
        const totalEst = tokens.length * baseMsPerWord + 500;
        karaokeTimer = setTimeout(() => playSentence(sIdx + 1), totalEst);
        return;
      }

      loadVoices();
      const utter = new SpeechSynthesisUtterance(sentence.vi);
      utter.lang = 'vi-VN';
      utter.rate = currentRate;
      utter.pitch = 1.0;
      if (selectedVoice) utter.voice = selectedVoice;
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
          const match = ranges.find(
            (r) => ev.charIndex >= r.start && ev.charIndex <= r.end
          ) || ranges.find((r) => r.start >= ev.charIndex);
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
        karaokeTimer = setTimeout(() => playSentence(sIdx + 1), 320);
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
        synth.speak(utter);
      } catch (_) {
        advance();
      }
    }

    playSentence(startSentenceIdx);
  }

  // Gentle tactile success chime via Web Audio API
  function playChime(type) {
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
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
    getVoiceStatus,
    speakKaraokeSentences,
    playChime,
    isPlaying: () => isPlayingKaraoke
  };
})(window);
