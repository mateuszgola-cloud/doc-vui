# Đọc Vui — 5-Minute Daily Southern Vietnamese Reading Trainer

A lightweight, mobile-first Progressive Web App (PWA) crafted for Vietnamese heritage speakers who already understand spoken Southern Vietnamese and want to master written vowels, vowel blending (*ghép vần*), and smooth reading across home/kids, children's books, and news.

## Features
- **5-Min Daily Routine**: Guided 3-step habit with streak counter & `localStorage` persistence:
  1. **1-Min Vowel Warmup** — daily rotating vowels with plain-English mouth-shape cues.
  2. **2-Min Audio Blend Quiz** — audio-first multiple-choice vowel & tone discrimination.
  3. **2-Min Karaoke Read-Along** — synced word highlighting with tap-any-word breakdowns.
- **Vowels & Southern Tone Cheat Sheet**: Grouped vowel families (`a / ă / â`, `e / ê`, `o / ô / ơ`, `u / ư`, `i / y`) plus a Southern tone reference highlighting the natural Southern `hỏi` / `ngã` merger.
- **Blends & Interactive *Ghép Vần* Builder**: Visual vowel blender (`ươ`, `ưa`, `iê`, `uô`, `ơi`, `uôi`, `ươi`, `oai`, `iêu`, `uyê`) and an interactive consonant + blend + tone combiner with automatic orthographic tone placement and spelling rules (`c → k`, `ng → ngh`).
- **Karaoke Read**: 3 levels (*Home & Kids*, *Children's Book*, *News Bridge*) with synced word highlighting, toggleable English translations, and tap-any-word vowel/tone popups.
- **Southern Vietnamese Audio**: Uses the Web Speech API (`vi-VN`), preferring Apple's **Linh** voice on iOS and Google's Vietnamese voice on Android, with a `0.7x / 1.0x` playback speed toggle and an in-app `ⓘ` setup guide.
- **Full Offline PWA**: Relative (`./`) paths for GitHub Pages subpath hosting, Service Worker offline caching, and iOS/Android home-screen installation support.

## Running Locally
No build step required — serve with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
