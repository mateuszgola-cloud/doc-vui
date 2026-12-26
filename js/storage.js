(function (global) {
  'use strict';

  const STORAGE_KEY = 'doc_vui_state_v1';

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    return {
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      completedDates: [],
      dailyDate: getTodayKey(),
      dailySteps: {
        warmup: false,
        quiz: false,
        read: false
      },
      dailyQuizScore: null,
      playbackRate: 0.7,
      showEnglish: false,
      activeTab: 'daily',
      activeLevel: 'home',
      totalWordsTapped: 0
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const state = Object.assign(base, parsed);
      state.dailySteps = Object.assign(base.dailySteps, parsed.dailySteps || {});
      if (!Array.isArray(state.completedDates)) state.completedDates = [];

      const today = getTodayKey();
      const yesterday = getYesterdayKey();

      // Reset daily steps if a new day has started
      if (state.dailyDate !== today) {
        state.dailyDate = today;
        state.dailySteps = { warmup: false, quiz: false, read: false };
        state.dailyQuizScore = null;
      }

      // Keep streak alive only if completed today or yesterday
      if (
        state.lastCompletedDate &&
        state.lastCompletedDate !== today &&
        state.lastCompletedDate !== yesterday
      ) {
        state.streak = 0;
      }

      return state;
    } catch (_) {
      return base;
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore private browsing quota errors gracefully
    }
  }

  function completeDailyStep(state, stepKey, meta) {
    const today = getTodayKey();
    if (state.dailyDate !== today) {
      state.dailyDate = today;
      state.dailySteps = { warmup: false, quiz: false, read: false };
      state.dailyQuizScore = null;
    }

    state.dailySteps[stepKey] = true;
    if (meta && typeof meta.quizScore === 'number') {
      state.dailyQuizScore = meta.quizScore;
    }

    const allDone =
      state.dailySteps.warmup &&
      state.dailySteps.quiz &&
      state.dailySteps.read;

    let justCompletedDay = false;
    if (allDone && state.lastCompletedDate !== today) {
      const yesterday = getYesterdayKey();
      state.streak = state.lastCompletedDate === yesterday ? state.streak + 1 : 1;
      if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
      }
      state.lastCompletedDate = today;
      if (!state.completedDates.includes(today)) {
        state.completedDates.push(today);
        if (state.completedDates.length > 60) {
          state.completedDates = state.completedDates.slice(-60);
        }
      }
      justCompletedDay = true;
    }

    saveState(state);
    return { state, allDone, justCompletedDay };
  }

  function getLast7Days(state) {
    const days = [];
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      days.push({
        key,
        label: labels[d.getDay()],
        isToday: i === 0,
        done: state.completedDates.includes(key)
      });
    }
    return days;
  }

  global.DocVui = global.DocVui || {};
  global.DocVui.Storage = {
    getTodayKey,
    loadState,
    saveState,
    completeDailyStep,
    getLast7Days
  };
})(window);
