(function (global) {
  'use strict';

  const { Storage, Phonetics, Data, Audio } = global.DocVui;

  // Application State
  let state = Storage.loadState();

  // Ephemeral UI State
  const ui = {
    dailyStep: 0, // 0 = warmup, 1 = quiz, 2 = read
    warmupIdx: 0,
    warmupSeen: new Set([0]),
    quizIdx: 0,
    quizAnswers: {}, // idx -> { chosen, correct }
    vowelFilter: 'all',
    builderOnset: 'n',
    builderRhymeId: 'uoc',
    builderTone: 'sac',
    karaokeLevel: state.activeLevel || 'home',
    karaokeStoryId: null,
    activeKaraokeTarget: null, // 'daily' or 'karaoke'
    activeSentenceIdx: -1,
    activeWordIdx: -1
  };

  // Pick initial story for karaoke tab
  function ensureKaraokeStory() {
    const storiesInLevel = Data.KARAOKE_STORIES.filter(
      (s) => s.level === ui.karaokeLevel
    );
    if (
      !ui.karaokeStoryId ||
      !storiesInLevel.some((s) => s.id === ui.karaokeStoryId)
    ) {
      ui.karaokeStoryId = storiesInLevel[0].id;
    }
    return storiesInLevel.find((s) => s.id === ui.karaokeStoryId);
  }

  // Pick initial daily step (first incomplete step, or 0)
  function initDailyStep() {
    if (!state.dailySteps.warmup) ui.dailyStep = 0;
    else if (!state.dailySteps.quiz) ui.dailyStep = 1;
    else if (!state.dailySteps.read) ui.dailyStep = 2;
    else ui.dailyStep = 0;
  }

  // Safe HTML escaping
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function iconSpeaker(size) {
    const s = size || 16;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`;
  }

  function iconPlay(size) {
    const s = size || 18;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
  }

  function iconStop(size) {
    const s = size || 16;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5"></rect></svg>`;
  }

  function getTimeGreeting() {
    const h = new Date().getHours();
    if (h < 12) return { vi: 'Chào buổi sáng!', en: 'Good morning! Ready for 5 easy minutes?' };
    if (h < 18) return { vi: 'Chào buổi chiều!', en: 'Good afternoon! Let’s practice reading.' };
    return { vi: 'Chào buổi tối!', en: 'Good evening! Time for a quick 5-min read.' };
  }

  /* =========================================================
     HEADER & NAVIGATION
     ========================================================= */
  function updateHeader() {
    const streakEl = document.getElementById('header-streak-count');
    if (streakEl) streakEl.textContent = String(state.streak);

    const speedBtn = document.getElementById('speed-toggle-btn');
    if (speedBtn) {
      const isSlow = state.playbackRate <= 0.75;
      speedBtn.textContent = isSlow ? '0.7x' : '1.0x';
      speedBtn.classList.toggle('is-slow', isSlow);
      speedBtn.setAttribute(
        'aria-label',
        `Playback speed ${isSlow ? '0.7x slow' : '1.0x normal'}. Tap to switch.`
      );
    }
  }

  function switchTab(tabId) {
    stopKaraokePlayback();
    state.activeTab = tabId;
    Storage.saveState(state);

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `panel-${tabId}`);
    });

    if (tabId === 'daily') renderDailyTab();
    else if (tabId === 'vowels') renderVowelsTab();
    else if (tabId === 'blends') renderBlendsTab();
    else if (tabId === 'karaoke') renderKaraokeTab();

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* =========================================================
     KARAOKE PLAYBACK HELPER (Shared by Daily Step 3 & Karaoke Tab)
     ========================================================= */
  function stopKaraokePlayback() {
    Audio.stop();
    ui.activeKaraokeTarget = null;
    ui.activeSentenceIdx = -1;
    ui.activeWordIdx = -1;
    clearWordHighlights();
    updateKaraokePlayButtons();
  }

  function clearWordHighlights() {
    document.querySelectorAll('.k-word.is-active').forEach((el) => {
      el.classList.remove('is-active');
    });
    document.querySelectorAll('.karaoke-sentence.is-current-sentence').forEach((el) => {
      el.classList.remove('is-current-sentence');
    });
  }

  function updateKaraokePlayButtons() {
    document.querySelectorAll('[data-karaoke-play]').forEach((btn) => {
      const target = btn.dataset.karaokePlay;
      const isThisPlaying = Audio.isPlaying() && ui.activeKaraokeTarget === target;
      btn.innerHTML = isThisPlaying
        ? `${iconStop(15)}<span>Stop</span>`
        : `${iconPlay(15)}<span>Read Aloud</span>`;
      btn.classList.toggle('btn-secondary', isThisPlaying);
      btn.classList.toggle('btn-primary', !isThisPlaying);
    });
  }

  function startKaraoke(targetScope, story, startSentenceIdx) {
    if (Audio.isPlaying() && ui.activeKaraokeTarget === targetScope && typeof startSentenceIdx !== 'number') {
      stopKaraokePlayback();
      return;
    }

    stopKaraokePlayback();
    ui.activeKaraokeTarget = targetScope;

    Audio.speakKaraokeSentences(story.sentences, {
      startSentenceIdx: typeof startSentenceIdx === 'number' ? startSentenceIdx : 0,
      onSentenceChange: (sIdx) => {
        ui.activeSentenceIdx = sIdx;
        clearWordHighlights();
        const sentEl = document.querySelector(
          `[data-scope="${targetScope}"] .karaoke-sentence[data-sidx="${sIdx}"]`
        );
        if (sentEl) {
          sentEl.classList.add('is-current-sentence');
        }
      },
      onHighlight: (sIdx, wIdx) => {
        ui.activeSentenceIdx = sIdx;
        ui.activeWordIdx = wIdx;
        document
          .querySelectorAll(`[data-scope="${targetScope}"] .k-word.is-active`)
          .forEach((el) => el.classList.remove('is-active'));
        if (sIdx >= 0 && wIdx >= 0) {
          const wordEl = document.querySelector(
            `[data-scope="${targetScope}"] .k-word[data-sidx="${sIdx}"][data-widx="${wIdx}"]`
          );
          if (wordEl) {
            wordEl.classList.add('is-active');
          }
        }
      },
      onComplete: () => {
        ui.activeKaraokeTarget = null;
        ui.activeSentenceIdx = -1;
        ui.activeWordIdx = -1;
        clearWordHighlights();
        updateKaraokePlayButtons();
      }
    });
    updateKaraokePlayButtons();
  }

  function renderKaraokeReaderHTML(scope, story) {
    const isPlayingThis = Audio.isPlaying() && ui.activeKaraokeTarget === scope;
    const sentencesHtml = story.sentences
      .map((s, sIdx) => {
        const tokens = s.vi.split(/\s+/).filter(Boolean);
        const wordsHtml = tokens
          .map(
            (tok, wIdx) =>
              `<span class="k-word" data-story-id="${esc(story.id)}" data-sidx="${sIdx}" data-widx="${wIdx}" data-word="${esc(tok)}" role="button" tabindex="0">${esc(tok)}</span>`
          )
          .join(' ');
        const enHtml = state.showEnglish
          ? `<div class="karaoke-en-line">${esc(s.en)}</div>`
          : '';

        return `
          <div class="karaoke-sentence" data-sidx="${sIdx}">
            <div class="karaoke-sentence-head">
              <div class="karaoke-vi-line">${wordsHtml}</div>
              <button type="button" class="sentence-play-mini" data-play-sentence="${sIdx}" data-scope-target="${esc(scope)}" data-story-id="${esc(story.id)}" aria-label="Read this sentence aloud" title="Read this sentence">
                ${iconSpeaker(15)}
              </button>
            </div>
            ${enHtml}
          </div>
        `;
      })
      .join('');

    const tagsHtml = (story.focusBlends || [])
      .map((b) => `<span class="focus-tag">${esc(b)}</span>`)
      .join('');

    return `
      <div class="card" data-scope="${esc(scope)}">
        <div style="margin-bottom: 10px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <h3 style="margin:0; font-size:1.12rem; font-weight:800;">${esc(story.title)}</h3>
              <p style="margin:2px 0 0; font-size:0.82rem; color:var(--ink-muted);">${esc(story.enTitle)} · ${esc(story.readTime)}</p>
            </div>
          </div>
          <div class="focus-tags">${tagsHtml}</div>
        </div>

        <div class="karaoke-toolbar">
          <div class="karaoke-play-group">
            <button type="button" class="btn btn-sm ${isPlayingThis ? 'btn-secondary' : 'btn-primary'}" data-karaoke-play="${esc(scope)}" data-story-id="${esc(story.id)}">
              ${isPlayingThis ? `${iconStop(15)}<span>Stop</span>` : `${iconPlay(15)}<span>Read Aloud</span>`}
            </button>
          </div>
          <button type="button" class="toggle-en-btn ${state.showEnglish ? 'is-on' : ''}" data-toggle-english="1" aria-pressed="${state.showEnglish ? 'true' : 'false'}">
            ${state.showEnglish ? 'English: On' : 'Show English'}
          </button>
        </div>

        <div class="karaoke-hint-bar">
          <span>Tap any word to hear it &amp; see its vowel + tone breakdown.</span>
        </div>

        ${sentencesHtml}
      </div>
    `;
  }

  /* =========================================================
     TAB 1: 5-MIN DAILY ROUTINE
     ========================================================= */
  function renderDailyTab() {
    const container = document.getElementById('panel-daily');
    const greeting = getTimeGreeting();
    const stepsDone = [
      state.dailySteps.warmup,
      state.dailySteps.quiz,
      state.dailySteps.read
    ].filter(Boolean).length;
    const pct = Math.round((stepsDone / 3) * 100);
    const last7 = Storage.getLast7Days(state);

    const weekHtml = last7
      .map(
        (d) => `
          <div class="week-day ${d.isToday ? 'is-today' : ''} ${d.done ? 'is-done' : ''}">
            <div class="week-dot">${d.done ? '✓' : d.label}</div>
            <span>${d.isToday ? 'Today' : d.label}</span>
          </div>
        `
      )
      .join('');

    const celebrateHtml =
      stepsDone === 3
        ? `
          <div class="celebrate-banner">
            <div style="font-size:1.75rem;" aria-hidden="true">🎉</div>
            <div>
              <h3>Tuyệt vời! Today's 5 minutes complete!</h3>
              <p>You kept your Southern reading streak alive (${state.streak} ${state.streak === 1 ? 'day' : 'days'}). Feel free to replay any step.</p>
            </div>
          </div>
        `
        : '';

    const stepDefs = [
      { idx: 0, key: 'warmup', min: '1 MIN', name: 'Vowel Warmup' },
      { idx: 1, key: 'quiz', min: '2 MIN', name: 'Audio Blend Quiz' },
      { idx: 2, key: 'read', min: '2 MIN', name: 'Karaoke Read' }
    ];

    const stepTabsHtml = stepDefs
      .map((s) => {
        const isDone = state.dailySteps[s.key];
        const isActive = ui.dailyStep === s.idx;
        return `
          <button type="button" class="routine-step-tab ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-daily-step="${s.idx}">
            <div class="step-meta">
              <span class="step-min">${s.min}</span>
              <span class="step-check">${isDone ? '✓' : s.idx + 1}</span>
            </div>
            <span class="step-name">${s.name}</span>
          </button>
        `;
      })
      .join('');

    let activeStepHtml = '';
    if (ui.dailyStep === 0) activeStepHtml = renderDailyWarmupHTML();
    else if (ui.dailyStep === 1) activeStepHtml = renderDailyQuizHTML();
    else activeStepHtml = renderDailyReadHTML();

    container.innerHTML = `
      <div class="card daily-hero">
        <div class="daily-hero-top">
          <div>
            <p class="section-eyebrow">5-Minute Daily Habit</p>
            <h2 class="section-heading">${esc(greeting.vi)}</h2>
            <p class="section-lead mb-0">${esc(greeting.en)}</p>
          </div>
          <div class="streak-badge-lg" aria-label="Current streak ${state.streak} days">
            <span class="streak-badge-num">🔥 ${state.streak}</span>
            <span class="streak-badge-lbl">${state.streak === 1 ? 'Day' : 'Days'}</span>
          </div>
        </div>

        <div class="progress-header">
          <span>Today's Routine</span>
          <span>${stepsDone} / 3 steps (${pct}%)</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="week-strip">${weekHtml}</div>
      </div>

      ${celebrateHtml}

      <div class="routine-steps-nav" role="group" aria-label="Daily steps">
        ${stepTabsHtml}
      </div>

      ${activeStepHtml}
    `;
  }

  function renderDailyWarmupHTML() {
    const vowels = Data.getTodayWarmupVowels();
    const v = vowels[ui.warmupIdx] || vowels[0];
    const isLast = ui.warmupIdx === vowels.length - 1;

    const dotsHtml = vowels
      .map((_, i) => {
        const cls =
          i === ui.warmupIdx
            ? 'is-current'
            : ui.warmupSeen.has(i)
            ? 'is-seen'
            : '';
        return `<span class="warmup-dot ${cls}"></span>`;
      })
      .join('');

    const wordsHtml = v.words
      .map(
        (w) => `
          <button type="button" class="word-chip" data-speak="${esc(w.vi)}">
            <span class="word-chip-vi">${esc(w.vi)}</span>
            <span class="word-chip-en">${esc(w.en)}</span>
          </button>
        `
      )
      .join('');

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <span class="section-eyebrow mb-0">Step 1 · 1-Min Vowel Warmup</span>
          <span class="text-muted">${ui.warmupIdx + 1} of ${vowels.length}</span>
        </div>

        <div class="warmup-card-stage">
          <div class="warmup-dots">${dotsHtml}</div>
          <button type="button" class="warmup-big-vowel" data-speak="${esc(v.speakText)}" aria-label="Hear vowel ${esc(v.char)}">
            ${esc(v.char)}
          </button>
          <p class="warmup-label">${esc(v.label)} <span class="text-muted">(${esc(v.familyTitle)})</span></p>
          <p class="warmup-cue">${esc(v.mouthCue)}</p>

          <div class="word-chip-grid">${wordsHtml}</div>
        </div>

        <div class="warmup-actions">
          <button type="button" class="btn btn-secondary" data-warmup-nav="prev" ${ui.warmupIdx === 0 ? 'disabled style="opacity:0.45"' : ''}>
            Back
          </button>
          ${
            isLast
              ? `<button type="button" class="btn btn-jade" data-complete-step="warmup">Finish Warmup →</button>`
              : `<button type="button" class="btn btn-primary" data-warmup-nav="next">Next Vowel →</button>`
          }
        </div>
      </div>
    `;
  }

  function renderDailyQuizHTML() {
    const questions = Data.getTodayQuizQuestions();
    const q = questions[ui.quizIdx] || questions[0];
    const ans = ui.quizAnswers[ui.quizIdx];
    const totalAnswered = Object.keys(ui.quizAnswers).length;
    const correctCount = Object.values(ui.quizAnswers).filter((a) => a.correct).length;
    const isFinished = totalAnswered === questions.length && ui.quizIdx === questions.length - 1 && Boolean(ans);

    const optionsHtml = q.options
      .map((opt) => {
        let cls = '';
        if (ans) {
          if (opt === q.word) cls = 'is-correct';
          else if (opt === ans.chosen) cls = 'is-wrong';
        }
        return `
          <button type="button" class="quiz-option-btn ${cls}" data-quiz-choice="${esc(opt)}" ${ans ? 'disabled' : ''}>
            ${esc(opt)}
          </button>
        `;
      })
      .join('');

    const feedbackHtml = ans
      ? `
        <div class="quiz-feedback ${ans.correct ? 'is-correct' : 'is-wrong'}">
          <strong>${ans.correct ? 'Đúng rồi! Spot on.' : `Almost — it's "${esc(q.word)}"`}</strong>
          (${esc(q.meaning)})<br>
          <span>${esc(q.hint)}</span>
        </div>
      `
      : '';

    let actionBtn = '';
    if (ans) {
      if (isFinished) {
        actionBtn = `
          <button type="button" class="btn btn-jade btn-full" data-complete-step="quiz" data-quiz-score="${correctCount}">
            Save Quiz (${correctCount}/${questions.length}) &amp; Read →
          </button>
        `;
      } else {
        actionBtn = `
          <button type="button" class="btn btn-primary btn-full" data-quiz-next="1">
            Next Question →
          </button>
        `;
      }
    }

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <span class="section-eyebrow mb-0">Step 2 · Blend Quiz</span>
          <span class="text-muted" style="white-space:nowrap; flex-shrink:0;">Q ${ui.quizIdx + 1}/${questions.length} · Score ${correctCount}</span>
        </div>

        <div class="quiz-audio-hero">
          <button type="button" id="quiz-play-btn" class="quiz-play-circle" data-speak="${esc(q.word)}" aria-label="Play Southern Vietnamese word">
            ${iconSpeaker(30)}
          </button>
          <p class="quiz-prompt-sub">Tap to listen, then pick the exact spelling</p>
        </div>

        <div class="quiz-options-grid">${optionsHtml}</div>

        ${feedbackHtml}
        ${actionBtn}
      </div>
    `;
  }

  function renderDailyReadHTML() {
    const story = Data.getTodayStory();
    const isDone = state.dailySteps.read;

    return `
      <div style="margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span class="section-eyebrow mb-0">Step 3 · Karaoke Read</span>
        <span class="text-muted" style="white-space:nowrap; flex-shrink:0;">Today's Pick</span>
      </div>

      ${renderKaraokeReaderHTML('daily', story)}

      <button type="button" class="btn btn-jade btn-full" data-complete-step="read">
        ${isDone ? '✓ Daily Read Completed (Tap to Re-Celebrate)' : 'Complete Today’s 5-Min Practice ✓'}
      </button>
    `;
  }

  /* =========================================================
     TAB 2: VOWELS & SOUTHERN TONE CHEAT SHEET
     ========================================================= */
  function renderVowelsTab() {
    const container = document.getElementById('panel-vowels');

    const pillsHtml = [
      `<button type="button" class="filter-pill ${ui.vowelFilter === 'all' ? 'is-active' : ''}" data-vowel-filter="all">All</button>`
    ]
      .concat(
        Data.VOWEL_FAMILIES.map(
          (f) =>
            `<button type="button" class="filter-pill ${ui.vowelFilter === f.id ? 'is-active' : ''}" data-vowel-filter="${esc(f.id)}">${esc(f.title)}</button>`
        )
      )
      .join('');

    const visibleFamilies =
      ui.vowelFilter === 'all'
        ? Data.VOWEL_FAMILIES
        : Data.VOWEL_FAMILIES.filter((f) => f.id === ui.vowelFilter);

    const familiesHtml = visibleFamilies
      .map((fam) => {
        const vowelsHtml = fam.vowels
          .map((v) => {
            const wordsHtml = v.words
              .map(
                (w) => `
                  <button type="button" class="word-chip" data-speak="${esc(w.vi)}">
                    <span class="word-chip-vi">${esc(w.vi)}</span>
                    <span class="word-chip-en">${esc(w.en)}</span>
                  </button>
                `
              )
              .join('');

            return `
              <div class="card vowel-card">
                <div class="vowel-card-head">
                  <button type="button" class="vowel-glyph-btn" data-speak="${esc(v.speakText)}" aria-label="Hear ${esc(v.char)}">
                    ${esc(v.char)}
                    <span class="vowel-glyph-sound">${iconSpeaker(13)}</span>
                  </button>
                  <div class="vowel-meta">
                    <h4 class="vowel-meta-title">${esc(v.label)}</h4>
                    <p class="vowel-meta-cue">${esc(v.mouthCue)}</p>
                  </div>
                </div>
                <div class="vowel-words-row">${wordsHtml}</div>
              </div>
            `;
          })
          .join('');

        return `
          <div style="margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
              <h3 style="margin:0; font-size:1.15rem; font-weight:800;">${esc(fam.title)}</h3>
              <span class="text-muted">${esc(fam.subtitle)}</span>
            </div>
            <p style="margin:0 0 10px; font-size:0.84rem; color:var(--ink-secondary);">${esc(fam.tip)}</p>
            ${vowelsHtml}
          </div>
        `;
      })
      .join('');

    const tonesHtml = Data.TONES_CHEATSHEET.map(
      (t) => `
        <button type="button" class="tone-card ${t.merged ? 'is-merged' : ''}" data-speak="${esc(t.examplePair)}, ${esc(t.homeWord)}">
          <div class="tone-card-top">
            <span class="tone-name">${esc(t.name)}</span>
            ${t.merged ? '<span class="tone-merge-tag">Same in South</span>' : ''}
          </div>
          <svg class="tone-svg" viewBox="0 0 64 40" aria-hidden="true">
            <line x1="6" y1="20" x2="58" y2="20" stroke="rgba(30,36,33,0.12)" stroke-dasharray="3 3" stroke-width="1.5"></line>
            <path d="${t.svgPath}" fill="none" stroke="${t.merged ? '#C97B12' : '#D95D39'}" stroke-width="3.2" stroke-linecap="round"></path>
          </svg>
          <div class="tone-pair">${esc(t.examplePair)} <span>· ${esc(t.homeWord)} (${esc(t.homeMeaning)})</span></div>
          <div class="tone-cue-sm">${esc(t.cue)}</div>
        </button>
      `
    ).join('');

    container.innerHTML = `
      <p class="section-eyebrow">Sound-to-Letter Map</p>
      <h2 class="section-heading">Southern Vowel Families</h2>
      <p class="section-lead">Tap any vowel or home word to hear it. Focus on the mouth shape so your eyes instantly match the sounds you already know.</p>

      <div class="family-pills" role="group" aria-label="Filter vowel family">
        ${pillsHtml}
      </div>

      ${familiesHtml}

      <div style="margin-top:24px;">
        <p class="section-eyebrow">Southern Accent Shortcut</p>
        <h2 class="section-heading">Tone Cheat Sheet (Dấu Thanh)</h2>
        <div class="southern-callout">
          <div style="font-size:1.15rem;" aria-hidden="true">💡</div>
          <div>
            <strong>Southern Merger Secret:</strong> In everyday Southern Vietnamese, <strong>Hỏi (ả)</strong> and <strong>Ngã (ã)</strong> merge into the <em>exact same</em> smooth dipping-rising sound! You only have 5 spoken tones to listen for, even though books print 6 marks.
          </div>
        </div>

        <div class="tones-grid">${tonesHtml}</div>
      </div>
    `;
  }

  /* =========================================================
     TAB 3: BLENDS & INTERACTIVE GHÉP VẦN BUILDER
     ========================================================= */
  function renderBlendsTab() {
    const container = document.getElementById('panel-blends');

    const rhymeSpec =
      Data.BUILDER_RHYMES.find((r) => r.id === ui.builderRhymeId) ||
      Data.BUILDER_RHYMES[0];
    const built = Phonetics.buildSyllable(
      ui.builderOnset,
      rhymeSpec,
      ui.builderTone
    );
    if (built.effectiveTone !== ui.builderTone) {
      ui.builderTone = built.effectiveTone;
    }

    const meaning = Data.REAL_WORD_GLOSSARY[built.word] || '';
    const onsetObj = Data.BUILDER_ONSETS.find((o) => o.value === ui.builderOnset);
    const toneInfo = Phonetics.TONE_INFO[built.effectiveTone];

    const onsetChips = Data.BUILDER_ONSETS.map(
      (o) => `
        <button type="button" class="pick-chip ${ui.builderOnset === o.value ? 'is-selected' : ''}" data-builder-onset="${esc(o.value)}">
          ${esc(o.label)}
        </button>
      `
    ).join('');

    const rhymeChips = Data.BUILDER_RHYMES.map(
      (r) => `
        <button type="button" class="pick-chip ${ui.builderRhymeId === r.id ? 'is-selected' : ''}" data-builder-rhyme="${esc(r.id)}">
          ${esc(r.label)}
        </button>
      `
    ).join('');

    const toneChips = Phonetics.TONE_KEYS.map((tk) => {
      const info = Phonetics.TONE_INFO[tk];
      const disabled = rhymeSpec.checkedOnly && tk !== 'sac' && tk !== 'nang';
      return `
        <button type="button" class="pick-chip is-tone ${ui.builderTone === tk ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}" data-builder-tone="${esc(tk)}" ${disabled ? 'disabled' : ''}>
          ${esc(info.name)}
        </button>
      `;
    }).join('');

    const equationParts = [];
    if (built.actualOnset) equationParts.push(built.actualOnset);
    equationParts.push(rhymeSpec.label);
    equationParts.push(toneInfo.name.toLowerCase());

    const notes = [built.spellingNote, built.toneAdjustedNote, onsetObj && onsetObj.value ? onsetObj.note : '']
      .filter(Boolean)
      .join(' · ');

    const blendsHtml = Data.VOWEL_BLENDS.map((b) => {
      const partsHtml = b.parts
        .map(
          (p, i) =>
            `<button type="button" class="blend-part-btn" data-speak="${esc(p)}">${esc(p)}</button>${
              i < b.parts.length - 1 ? '<span class="blend-op">+</span>' : ''
            }`
        )
        .join('');

      const exHtml = b.examples
        .map(
          (ex) => `
            <button type="button" class="word-chip" data-speak="${esc(ex.vi)}">
              <span class="word-chip-vi">${esc(ex.vi)}</span>
              <span class="word-chip-en">${esc(ex.en)}</span>
            </button>
          `
        )
        .join('');

      return `
        <div class="card">
          <div class="blend-formula">
            ${partsHtml}
            <span class="blend-op">→</span>
            <button type="button" class="blend-result-btn" data-speak="${esc(b.sampleSpeak)}">
              ${esc(b.result)}
              ${iconSpeaker(15)}
            </button>
          </div>
          <p class="blend-rule"><strong>Rule:</strong> ${esc(b.rule)}</p>
          <p class="blend-rule" style="color:var(--jade-dark); margin-bottom:12px;"><strong>Feel it:</strong> ${esc(b.southernTip)}</p>
          <div class="vowel-words-row">${exHtml}</div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <p class="section-eyebrow">Interactive Ghép Vần</p>
      <h2 class="section-heading">Build &amp; Hear Combiner</h2>
      <p class="section-lead">Snap a consonant, vowel blend, and tone together — watch where the tone mark lands automatically.</p>

      <div class="card builder-card">
        <div class="builder-stage">
          <button type="button" id="builder-word-play" class="builder-word-btn" data-speak="${esc(built.word)}" aria-label="Hear ${esc(built.word)}">
            ${esc(built.word)}
          </button>
          <div class="builder-equation">${esc(equationParts.join(' + '))}</div>
          ${
            meaning
              ? `<div class="builder-gloss is-real">✓ Everyday word: “${esc(meaning)}”</div>`
              : `<div class="builder-gloss is-practice">Sound practice syllable — tap to hear</div>`
          }
          ${notes ? `<div class="builder-note">${esc(notes)}</div>` : ''}
        </div>

        <div class="builder-group-label">1. Starting Consonant</div>
        <div class="chip-scroll">${onsetChips}</div>

        <div class="builder-group-label">2. Vowel Blend / Rhyme</div>
        <div class="chip-scroll">${rhymeChips}</div>

        <div class="builder-group-label">3. Tone Mark (Dấu)</div>
        <div class="chip-scroll">${toneChips}</div>

        <div class="builder-actions-row">
          <button type="button" class="btn btn-primary" style="flex:1; white-space:nowrap;" data-speak="${esc(built.word)}">
            ${iconSpeaker(16)} Hear “${esc(built.word)}”
          </button>
          <button type="button" class="btn btn-secondary" style="white-space:nowrap;" data-builder-shuffle="1">
            Shuffle
          </button>
        </div>
      </div>

      <div style="margin-top:24px;">
        <p class="section-eyebrow">Visual Blender</p>
        <h2 class="section-heading">How Vowels Combine</h2>
        <p class="section-lead">Tap each vowel piece, then tap the blended result or everyday Southern examples.</p>
        ${blendsHtml}
      </div>
    `;
  }

  /* =========================================================
     TAB 4: KARAOKE READ (3 LEVELS)
     ========================================================= */
  function renderKaraokeTab() {
    const container = document.getElementById('panel-karaoke');
    const activeStory = ensureKaraokeStory();
    const levelObj = Data.KARAOKE_LEVELS.find((l) => l.id === ui.karaokeLevel);
    const storiesInLevel = Data.KARAOKE_STORIES.filter(
      (s) => s.level === ui.karaokeLevel
    );

    const levelTabsHtml = Data.KARAOKE_LEVELS.map(
      (lvl) => `
        <button type="button" class="level-tab-btn ${lvl.id === ui.karaokeLevel ? 'is-active' : ''}" data-karaoke-level="${esc(lvl.id)}">
          <span class="level-tab-main">${esc(lvl.label)}</span>
          <span class="level-tab-sub">${esc(lvl.badge)}</span>
        </button>
      `
    ).join('');

    const storyChipsHtml = storiesInLevel
      .map(
        (st) => `
          <button type="button" class="story-chip ${st.id === activeStory.id ? 'is-active' : ''}" data-select-story="${esc(st.id)}">
            <span class="story-chip-title">${esc(st.title)}</span>
            <span class="story-chip-en">${esc(st.enTitle)}</span>
          </button>
        `
      )
      .join('');

    container.innerHTML = `
      <p class="section-eyebrow">Smooth Reading Bridge</p>
      <h2 class="section-heading">Karaoke Read-Along</h2>
      <p class="section-lead">${esc(levelObj ? levelObj.desc : '')}</p>

      <div class="level-tabs" role="group" aria-label="Reading difficulty levels">
        ${levelTabsHtml}
      </div>

      <div class="story-picker-row">
        ${storyChipsHtml}
      </div>

      ${renderKaraokeReaderHTML('karaoke', activeStory)}
    `;
  }

  /* =========================================================
     TAP-ANY-WORD BREAKDOWN POPUP SHEET
     ========================================================= */
  function openWordSheet(rawWord, storyId) {
    const story = Data.KARAOKE_STORIES.find((s) => s.id === storyId);
    const cleanLookup = rawWord
      .replace(/^[^a-zA-ZÀ-ỹđĐ]+|[^a-zA-ZÀ-ỹđĐ]+$/g, '')
      .toLowerCase();

    const contextMeaning =
      (story && story.glossary && story.glossary[cleanLookup]) ||
      Data.REAL_WORD_GLOSSARY[cleanLookup] ||
      '';

    const analysis = Phonetics.analyzeVietnameseWord(rawWord, contextMeaning);
    if (!analysis) return;

    state.totalWordsTapped = (state.totalWordsTapped || 0) + 1;
    Storage.saveState(state);

    // Speak the tapped word immediately!
    Audio.speak(analysis.word);

    const parts = [];
    if (analysis.onset) {
      parts.push(`
        <div class="anatomy-pill">
          <span class="anatomy-k">Start</span>
          <span class="anatomy-v">${esc(analysis.onset)}</span>
        </div>
      `);
    }
    if (analysis.vowelCore) {
      parts.push(`
        <div class="anatomy-pill is-vowel">
          <span class="anatomy-k">Vowel Blend</span>
          <span class="anatomy-v">${esc(analysis.vowelCore)}</span>
        </div>
      `);
    }
    if (analysis.coda) {
      parts.push(`
        <div class="anatomy-pill">
          <span class="anatomy-k">Ending</span>
          <span class="anatomy-v">-${esc(analysis.coda)}</span>
        </div>
      `);
    }
    parts.push(`
      <div class="anatomy-pill is-tone">
        <span class="anatomy-k">Tone</span>
        <span class="anatomy-v">${esc(analysis.tone.name)}</span>
      </div>
    `);

    const contentEl = document.getElementById('word-sheet-content');
    contentEl.innerHTML = `
      <div class="breakdown-word-row">
        <div>
          <div id="word-sheet-title" class="breakdown-word">${esc(analysis.word)}</div>
          ${
            analysis.meaning
              ? `<div class="breakdown-meaning">${esc(analysis.meaning)}</div>`
              : `<div class="breakdown-meaning" style="color:var(--ink-muted);">Southern syllable breakdown</div>`
          }
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="speak-pill" data-speak="${esc(analysis.word)}">
            ${iconSpeaker(16)} Hear
          </button>
          <button type="button" id="close-word-sheet" class="sheet-close" aria-label="Close word breakdown">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <div class="anatomy-row">${parts.join('')}</div>

      <div class="card card-compact card-tinted">
        <p style="margin:0 0 6px; font-size:0.84rem;">
          <strong>Vowel Cue (${esc(analysis.vowelCore || '—')}):</strong> ${esc(analysis.cue)}
        </p>
        <p style="margin:0; font-size:0.84rem;">
          <strong>Tone (${esc(analysis.tone.name)} · ${esc(analysis.tone.english)}):</strong> ${esc(analysis.tone.southernCue)}
        </p>
        ${
          analysis.southernOnsetNote
            ? `<p style="margin:6px 0 0; font-size:0.84rem; color:var(--jade-dark);"><strong>Southern Note:</strong> ${esc(analysis.southernOnsetNote)}</p>`
            : ''
        }
      </div>
    `;

    const sheet = document.getElementById('word-sheet');
    sheet.classList.add('is-open');
  }

  function closeWordSheet() {
    document.getElementById('word-sheet').classList.remove('is-open');
  }

  /* =========================================================
     VOICE & INSTALL GUIDE MODAL (ⓘ)
     ========================================================= */
  function refreshVoiceSheetUI() {
    const status = Audio.getVoiceStatus();
    const statusEl = document.getElementById('voice-status-name');
    if (statusEl) {
      statusEl.textContent = status.isLinh
        ? `${status.voiceName} ✓`
        : status.voiceName;
    }

    const selectEl = document.getElementById('voice-picker-select');
    if (selectEl) {
      const options = [
        `<option value="auto">Auto (Prefer Linh / Southern vi-VN)</option>`,
        `<option value="system-default">System Default (vi-VN only — iOS fallback)</option>`
      ];
      (status.viVoices || []).forEach((v) => {
        options.push(
          `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`
        );
      });
      selectEl.innerHTML = options.join('');
      selectEl.value = status.voicePref || 'auto';
    }
  }

  function openInfoSheet() {
    refreshVoiceSheetUI();
    document.getElementById('info-sheet').classList.add('is-open');
  }

  function closeInfoSheet() {
    document.getElementById('info-sheet').classList.remove('is-open');
  }

  /* =========================================================
     GLOBAL EVENT DELEGATION
     ========================================================= */
  function setupEventListeners() {
    // Bottom nav tabs
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Header speed toggle (0.7x / 1.0x)
    document.getElementById('speed-toggle-btn').addEventListener('click', () => {
      const nextRate = state.playbackRate <= 0.75 ? 1.0 : 0.7;
      state.playbackRate = nextRate;
      Audio.setRate(nextRate);
      Storage.saveState(state);
      updateHeader();
    });

    // Info modal open/close & voice picker
    document.getElementById('info-guide-btn').addEventListener('click', openInfoSheet);
    document.getElementById('close-info-sheet').addEventListener('click', closeInfoSheet);
    const voiceSelect = document.getElementById('voice-picker-select');
    if (voiceSelect) {
      voiceSelect.addEventListener('change', (e) => {
        Audio.setVoicePref(e.target.value);
        refreshVoiceSheetUI();
        const diagEl = document.getElementById('voice-diag-line');
        Audio.speak('Xin chào, tiếng Việt miền Nam!', {
          onStatus: (msg) => {
            if (diagEl) diagEl.textContent = msg;
          }
        });
      });
    }
    const beepBtn = document.getElementById('test-beep-btn');
    if (beepBtn) {
      beepBtn.addEventListener('click', () => {
        const ok = Audio.playChime('beep');
        const diagEl = document.getElementById('voice-diag-line');
        if (diagEl) {
          diagEl.textContent = ok
            ? 'Beep sent — if silent, turn OFF iPhone Silent Mode!'
            : 'Web Audio unavailable';
        }
      });
    }
    document.getElementById('test-voice-btn').addEventListener('click', () => {
      const diagEl = document.getElementById('voice-diag-line');
      if (diagEl) diagEl.textContent = 'Starting…';
      Audio.speak('Chào bạn! Hôm nay mình cùng luyện đọc tiếng Việt miền Nam nha.', {
        onStatus: (msg) => {
          if (diagEl) diagEl.textContent = msg;
        }
      });
    });

    const reloadAppBtn = document.getElementById('reload-app-btn');
    if (reloadAppBtn) {
      reloadAppBtn.addEventListener('click', () => {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker
            .getRegistrations()
            .then((regs) => Promise.all(regs.map((r) => r.update())))
            .finally(() => window.location.reload());
        } else {
          window.location.reload();
        }
      });
    }

    // Sheet backdrop clicks & Escape key
    document.getElementById('info-sheet').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeInfoSheet();
    });
    document.getElementById('word-sheet').addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('#close-word-sheet')) {
        closeWordSheet();
      }
      const spk = e.target.closest('[data-speak]');
      if (spk) Audio.speak(spk.dataset.speak);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeWordSheet();
        closeInfoSheet();
      }
    });

    // Delegated interactions inside <main>
    const main = document.getElementById('app-main');
    main.addEventListener('click', (e) => {
      // 1. Tap any karaoke word -> breakdown popup + speak
      const kWord = e.target.closest('.k-word');
      if (kWord) {
        stopKaraokePlayback();
        openWordSheet(kWord.dataset.word, kWord.dataset.storyId);
        return;
      }

      // 2. Karaoke Read Aloud / Stop
      const playAllBtn = e.target.closest('[data-karaoke-play]');
      if (playAllBtn) {
        const story = Data.KARAOKE_STORIES.find(
          (s) => s.id === playAllBtn.dataset.storyId
        );
        if (story) startKaraoke(playAllBtn.dataset.karaokePlay, story);
        return;
      }

      // 3. Play single sentence in karaoke
      const playSentBtn = e.target.closest('[data-play-sentence]');
      if (playSentBtn) {
        const story = Data.KARAOKE_STORIES.find(
          (s) => s.id === playSentBtn.dataset.storyId
        );
        const sIdx = Number(playSentBtn.dataset.playSentence);
        if (story && !Number.isNaN(sIdx)) {
          startKaraoke(playSentBtn.dataset.scopeTarget, story, sIdx);
        }
        return;
      }

      // 4. Toggle English translation
      const toggleEnBtn = e.target.closest('[data-toggle-english]');
      if (toggleEnBtn) {
        state.showEnglish = !state.showEnglish;
        Storage.saveState(state);
        if (state.activeTab === 'daily') renderDailyTab();
        else if (state.activeTab === 'karaoke') renderKaraokeTab();
        return;
      }

      // 5. Daily Routine Step Tabs
      const stepTab = e.target.closest('[data-daily-step]');
      if (stepTab) {
        stopKaraokePlayback();
        ui.dailyStep = Number(stepTab.dataset.dailyStep);
        renderDailyTab();
        return;
      }

      // 6. Daily Step 1 Warmup Navigation
      const warmupNav = e.target.closest('[data-warmup-nav]');
      if (warmupNav) {
        const vowels = Data.getTodayWarmupVowels();
        if (warmupNav.dataset.warmupNav === 'next' && ui.warmupIdx < vowels.length - 1) {
          ui.warmupIdx++;
        } else if (warmupNav.dataset.warmupNav === 'prev' && ui.warmupIdx > 0) {
          ui.warmupIdx--;
        }
        ui.warmupSeen.add(ui.warmupIdx);
        renderDailyTab();
        Audio.speak(vowels[ui.warmupIdx].speakText);
        return;
      }

      // 7. Daily Step 2 Quiz Choice
      const quizChoice = e.target.closest('[data-quiz-choice]');
      if (quizChoice) {
        const questions = Data.getTodayQuizQuestions();
        const q = questions[ui.quizIdx];
        if (!q || ui.quizAnswers[ui.quizIdx]) return;
        const chosen = quizChoice.dataset.quizChoice;
        const correct = chosen === q.word;
        ui.quizAnswers[ui.quizIdx] = { chosen, correct };
        if (correct) Audio.playChime('ok');
        Audio.speak(q.word);
        renderDailyTab();
        return;
      }

      const quizNext = e.target.closest('[data-quiz-next]');
      if (quizNext) {
        const questions = Data.getTodayQuizQuestions();
        if (ui.quizIdx < questions.length - 1) {
          ui.quizIdx++;
          renderDailyTab();
          Audio.speak(questions[ui.quizIdx].word);
        }
        return;
      }

      // 8. Complete a Daily Step
      const completeStepBtn = e.target.closest('[data-complete-step]');
      if (completeStepBtn) {
        stopKaraokePlayback();
        const stepKey = completeStepBtn.dataset.completeStep;
        const score = completeStepBtn.dataset.quizScore
          ? Number(completeStepBtn.dataset.quizScore)
          : undefined;
        const res = Storage.completeDailyStep(state, stepKey, { quizScore: score });
        state = res.state;
        updateHeader();

        if (res.justCompletedDay || stepKey === 'read') {
          Audio.playChime('celebrate');
        } else {
          Audio.playChime('ok');
        }

        if (stepKey === 'warmup') ui.dailyStep = 1;
        else if (stepKey === 'quiz') ui.dailyStep = 2;

        renderDailyTab();
        return;
      }

      // 9. Vowel Family Filter
      const vFilter = e.target.closest('[data-vowel-filter]');
      if (vFilter) {
        ui.vowelFilter = vFilter.dataset.vowelFilter;
        renderVowelsTab();
        return;
      }

      // 10. Ghép Vần Builder Controls
      const bOnset = e.target.closest('[data-builder-onset]');
      if (bOnset) {
        ui.builderOnset = bOnset.dataset.builderOnset;
        renderBlendsTab();
        const rhymeSpec = Data.BUILDER_RHYMES.find((r) => r.id === ui.builderRhymeId);
        const built = Phonetics.buildSyllable(ui.builderOnset, rhymeSpec, ui.builderTone);
        Audio.speak(built.word);
        return;
      }

      const bRhyme = e.target.closest('[data-builder-rhyme]');
      if (bRhyme) {
        ui.builderRhymeId = bRhyme.dataset.builderRhyme;
        renderBlendsTab();
        const rhymeSpec = Data.BUILDER_RHYMES.find((r) => r.id === ui.builderRhymeId);
        const built = Phonetics.buildSyllable(ui.builderOnset, rhymeSpec, ui.builderTone);
        Audio.speak(built.word);
        return;
      }

      const bTone = e.target.closest('[data-builder-tone]');
      if (bTone && !bTone.disabled) {
        ui.builderTone = bTone.dataset.builderTone;
        renderBlendsTab();
        const rhymeSpec = Data.BUILDER_RHYMES.find((r) => r.id === ui.builderRhymeId);
        const built = Phonetics.buildSyllable(ui.builderOnset, rhymeSpec, ui.builderTone);
        Audio.speak(built.word);
        return;
      }

      const bShuffle = e.target.closest('[data-builder-shuffle]');
      if (bShuffle) {
        const presets = Data.BUILDER_PRESETS;
        let next = presets[Math.floor(Math.random() * presets.length)];
        if (
          next.onset === ui.builderOnset &&
          next.rhymeId === ui.builderRhymeId &&
          next.tone === ui.builderTone
        ) {
          next = presets[(presets.indexOf(next) + 1) % presets.length];
        }
        ui.builderOnset = next.onset;
        ui.builderRhymeId = next.rhymeId;
        ui.builderTone = next.tone;
        renderBlendsTab();
        const rhymeSpec = Data.BUILDER_RHYMES.find((r) => r.id === ui.builderRhymeId);
        const built = Phonetics.buildSyllable(ui.builderOnset, rhymeSpec, ui.builderTone);
        Audio.speak(built.word);
        return;
      }

      // 11. Karaoke Level & Story Pickers
      const kLevel = e.target.closest('[data-karaoke-level]');
      if (kLevel) {
        stopKaraokePlayback();
        ui.karaokeLevel = kLevel.dataset.karaokeLevel;
        state.activeLevel = ui.karaokeLevel;
        Storage.saveState(state);
        ui.karaokeStoryId = null;
        renderKaraokeTab();
        return;
      }

      const kStory = e.target.closest('[data-select-story]');
      if (kStory) {
        stopKaraokePlayback();
        ui.karaokeStoryId = kStory.dataset.selectStory;
        renderKaraokeTab();
        return;
      }

      // 12. Generic Tap-to-Hear Speak Buttons
      const speakEl = e.target.closest('[data-speak]');
      if (speakEl) {
        Audio.speak(speakEl.dataset.speak);
      }
    });

    // Keyboard activation for karaoke word spans
    main.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const kWord = e.target.closest('.k-word');
        if (kWord) {
          e.preventDefault();
          stopKaraokePlayback();
          openWordSheet(kWord.dataset.word, kWord.dataset.storyId);
        }
      }
    });
  }

  /* =========================================================
     SERVICE WORKER REGISTRATION (Relative ./sw.js)
     ========================================================= */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !reloading) {
          reloading = true;
          window.location.reload();
        }
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js')
          .then((reg) => reg.update().catch(() => {}))
          .catch(() => {
            // Silently ignore if served in an environment without SW support
          });
      });
    }
  }

  /* =========================================================
     BOOT
     ========================================================= */
  function init() {
    Audio.setRate(state.playbackRate);
    initDailyStep();
    updateHeader();
    setupEventListeners();
    switchTab(state.activeTab || 'daily');
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
