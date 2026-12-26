(function (global) {
  'use strict';

  // Exact Vietnamese vowel-to-tone lookup table:
  // Order: [ngang, sac, huyen, hoi, nga, nang]
  const VOWEL_TONE_TABLE = {
    'a': ['a', 'á', 'à', 'ả', 'ã', 'ạ'],
    'ă': ['ă', 'ắ', 'ằ', 'ẳ', 'ẵ', 'ặ'],
    'â': ['â', 'ấ', 'ầ', 'ẩ', 'ẫ', 'ậ'],
    'e': ['e', 'é', 'è', 'ẻ', 'ẽ', 'ẹ'],
    'ê': ['ê', 'ế', 'ề', 'ể', 'ễ', 'ệ'],
    'i': ['i', 'í', 'ì', 'ỉ', 'ĩ', 'ị'],
    'o': ['o', 'ó', 'ò', 'ỏ', 'õ', 'ọ'],
    'ô': ['ô', 'ố', 'ồ', 'ổ', 'ỗ', 'ộ'],
    'ơ': ['ơ', 'ớ', 'ờ', 'ở', 'ỡ', 'ợ'],
    'u': ['u', 'ú', 'ù', 'ủ', 'ũ', 'ụ'],
    'ư': ['ư', 'ứ', 'ừ', 'ử', 'ữ', 'ự'],
    'y': ['y', 'ý', 'ỳ', 'ỷ', 'ỹ', 'ỵ']
  };

  const TONE_KEYS = ['ngang', 'sac', 'huyen', 'hoi', 'nga', 'nang'];

  const TONE_INFO = {
    ngang: {
      key: 'ngang',
      name: 'Ngang',
      mark: 'a',
      english: 'Level & Smooth',
      southernCue: 'Mid-high steady voice — relaxed and flat, like a calm hum.',
      merged: false
    },
    sac: {
      key: 'sac',
      name: 'Sắc',
      mark: 'á',
      english: 'High Rising',
      southernCue: 'Starts mid and glides sharply upward, like asking "Huh?"',
      merged: false
    },
    huyen: {
      key: 'huyen',
      name: 'Huyền',
      mark: 'à',
      english: 'Low Falling',
      southernCue: 'Gentle downward sigh, warm and relaxed into your lower voice.',
      merged: false
    },
    hoi: {
      key: 'hoi',
      name: 'Hỏi',
      mark: 'ả',
      english: 'Dipping-Rising',
      southernCue: 'In Southern accent, Hỏi and Ngã sound identical: dip low then curve up smoothly!',
      merged: true
    },
    nga: {
      key: 'nga',
      name: 'Ngã',
      mark: 'ã',
      english: 'Dipping-Rising (Southern)',
      southernCue: 'Southern merger! Pronounced just like Hỏi — smooth dip and curve up (no Northern glottal break).',
      merged: true
    },
    nang: {
      key: 'nang',
      name: 'Nặng',
      mark: 'ạ',
      english: 'Low Heavy Drop',
      southernCue: 'Low and grounded with a slight gentle bottom bounce in the South.',
      merged: false
    }
  };

  // Reverse lookup: toned char -> { base, toneKey }
  const CHAR_TO_BASE_TONE = {};
  Object.keys(VOWEL_TONE_TABLE).forEach((base) => {
    VOWEL_TONE_TABLE[base].forEach((ch, idx) => {
      CHAR_TO_BASE_TONE[ch] = { base, toneKey: TONE_KEYS[idx] };
    });
  });

  const VOWEL_BASES = new Set(Object.keys(VOWEL_TONE_TABLE));

  const VOWEL_CUES = {
    'a': 'Open "ah" (father) — relaxed wide jaw.',
    'ă': 'Short snappy "ah" — quick clip into the ending consonant.',
    'â': 'Short centered "uh" (cup) — brief and relaxed.',
    'e': 'Wide "eh" (bed) — smile open.',
    'ê': 'Tight clean "ay" (say) — no "ee" glide at the end.',
    'i': 'Bright "ee" (see) — corners of mouth pulled wide.',
    'y': 'Same bright "ee" sound as "i".',
    'o': 'Open round "aw" (law) — tall oval lips.',
    'ô': 'Tight circle "oh" (go) — firmly rounded lips.',
    'ơ': 'Unrounded "uh" (her without "r") — lips stay flat.',
    'u': 'Pursed "oo" (food) — lips pushed forward.',
    'ư': 'Flat-lip "oo" — pull lips into a grin while saying "oo".',
    'ưa': 'Glide from flat-lip "ư" into open "a" (open ending: mưa, sữa).',
    'ươ': 'Glide "ư" → "ơ" when a consonant closes the word (nước, thương).',
    'ươi': '3-part smooth glide: ư → ơ → i (cười, bưởi, tươi).',
    'ia': 'Glide "i" → "a" at the end of a word (chia, mía, kìa).',
    'iê': 'Glide "i" → "ê" before an ending consonant (tiếng, biết, miền).',
    'iêu': '3-part glide: i → ê → u (hiểu, nhiều, chiều).',
    'yêu': 'Same 3-part glide as iêu (yêu, yếu).',
    'ua': 'Glide "u" → "a" at the end of a word (mua, của, lúa).',
    'uô': 'Glide "u" → "ô" before an ending consonant (muốn, buổi, cuốn).',
    'uôi': '3-part glide: u → ô → i (chuối, cuối, tuổi, nuôi).',
    'ơi': 'Unrounded "ơ" gliding to "i" (chơi, mới, trời, ơi).',
    'oai': 'Round "o" → wide "a" → "i" (xoài, ngoại, thoải).',
    'oa': 'Quick round "o" opening into "a" (hoa, loa, qua).',
    'oe': 'Quick round "o" opening into "e" (khỏe, xòe).',
    'uy': 'Quick pursed "u" sliding into bright "i" (thủy, quý).',
    'uyê': 'Smooth "u" → "i" → "ê" before a consonant (chuyện, quyết).',
    'ai': 'Open "a" sliding to "i" (bài, mai, hai, gái).',
    'ao': 'Open "a" rounding to "o" (sao, chào, ngon? no, vào, cáo).',
    'au': 'Short "a" sliding to "u" (sau, rau, màu, đau).',
    'âu': 'Short "â" sliding to "u" (câu, đâu, nấu, gấu).',
    'ay': 'Short "a" sliding fast to "y" (tay, ngay, mày, bay).',
    'ây': 'Short "â" sliding to "y" (cây, mây, mấy, đây).',
    'êu': 'Tight "ê" sliding to "u" (kêu, nếu, đều, bêu).',
    'eo': 'Wide "e" rounding to "o" (mèo, kẹo, theo, kéo).',
    'oi': 'Open "o" sliding to "i" (nói, hỏi, gọi, đói).',
    'ôi': 'Tight "ô" sliding to "i" (tôi, nồi, gối, rồi).',
    'ui': 'Pursed "u" sliding to "i" (vui, ngủi, túi, mũi).',
    'ưi': 'Flat-lip "ư" sliding to "i" (gửi, ngửi).',
    'ưu': 'Flat-lip "ư" sliding to "u" (lưu, cứu, cựu).',
    'iu': 'Bright "i" sliding to "u" (dịu, chịu, xíu).'
  };

  function stripToneAndExtract(str) {
    let toneKey = 'ngang';
    let plain = '';
    for (const ch of str.toLowerCase()) {
      const info = CHAR_TO_BASE_TONE[ch];
      if (info) {
        plain += info.base;
        if (info.toneKey !== 'ngang') {
          toneKey = info.toneKey;
        }
      } else {
        plain += ch;
      }
    }
    return { plain, toneKey };
  }

  // Known Vietnamese onsets sorted longest-first
  const ONSETS = [
    'ngh', 'ch', 'gh', 'gi', 'kh', 'ng', 'nh', 'ph', 'qu', 'th', 'tr',
    'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'x'
  ];

  function analyzeVietnameseWord(rawWord, contextMeaning) {
    const cleaned = String(rawWord || '').replace(/^[^a-zA-ZÀ-ỹđĐ]+|[^a-zA-ZÀ-ỹđĐ]+$/g, '');
    if (!cleaned) return null;

    const { plain, toneKey } = stripToneAndExtract(cleaned);
    let onset = '';
    let rest = plain;

    // Special case: standalone "gì" -> onset "gi", vowel "i"
    if (plain === 'gi' || plain === 'gin' || plain === 'git') {
      onset = 'gi';
      rest = 'i' + plain.slice(2);
    } else {
      for (const cand of ONSETS) {
        if (plain.startsWith(cand)) {
          // Ensure "gi" followed by consonant only doesn't eat the vowel
          if (cand === 'gi' && plain.length > 2 && !VOWEL_BASES.has(plain[2])) {
            onset = 'g';
            rest = plain.slice(1);
          } else {
            onset = cand;
            rest = plain.slice(cand.length);
          }
          break;
        }
      }
    }

    // Split rest into vowelCore + coda
    let vowelCore = '';
    let coda = '';
    let i = 0;
    while (i < rest.length && VOWEL_BASES.has(rest[i])) {
      vowelCore += rest[i];
      i++;
    }
    coda = rest.slice(i);

    const tone = TONE_INFO[toneKey] || TONE_INFO.ngang;
    const cue =
      VOWEL_CUES[vowelCore] ||
      (vowelCore.length > 1 && VOWEL_CUES[vowelCore[0]]) ||
      'Blend the vowels smoothly in one single syllable.';

    let southernOnsetNote = '';
    if (onset === 'd' || onset === 'gi' || onset === 'v') {
      southernOnsetNote =
        onset === 'v'
          ? 'In casual Southern speech, "v" often softens toward a light "y/v" sound.'
          : `In Southern Vietnamese, "${onset}" sounds like English "y" (as in "yes").`;
    } else if (onset === 'r') {
      southernOnsetNote = 'Southern "r" has a soft rolled or gentle English "r" touch.';
    } else if (onset === 'tr') {
      southernOnsetNote = 'Southern "tr" has a light curled-tongue "ch/tr" sound.';
    } else if (onset === 's') {
      southernOnsetNote = 'Southern "s" curls the tongue slightly back (like a soft "sh").';
    }

    return {
      word: cleaned,
      plain,
      onset,
      vowelCore,
      coda,
      tone,
      cue,
      southernOnsetNote,
      meaning: contextMeaning || ''
    };
  }

  // Apply orthographic spelling rule for c/k, g/gh, ng/ngh
  function adjustOnsetSpelling(onset, rhymePlain) {
    const first = rhymePlain[0] || '';
    const isFront = first === 'i' || first === 'e' || first === 'ê' || first === 'y';
    let actualOnset = onset;
    let spellingNote = '';

    if (onset === 'c' && isFront) {
      actualOnset = 'k';
      spellingNote = '"c" changes to "k" before i, e, ê';
    } else if (onset === 'g' && isFront && first !== 'i') {
      actualOnset = 'gh';
      spellingNote = '"g" changes to "gh" before e, ê';
    } else if (onset === 'ng' && isFront) {
      actualOnset = 'ngh';
      spellingNote = '"ng" changes to "ngh" before i, e, ê';
    }

    return { actualOnset, spellingNote };
  }

  // Determine which index in vowelCore receives the tone mark
  function getToneTargetIndex(vowelCore, hasCoda) {
    if (vowelCore.length <= 1) return 0;

    // Explicit rules for common multi-vowel clusters
    if (vowelCore === 'ươ') return 1; // ơ
    if (vowelCore === 'ươi') return 1; // ơ
    if (vowelCore === 'iê') return 1; // ê
    if (vowelCore === 'iêu') return 1; // ê
    if (vowelCore === 'yêu') return 1; // ê
    if (vowelCore === 'uô') return 1; // ô
    if (vowelCore === 'uôi') return 1; // ô
    if (vowelCore === 'uyê') return 2; // ê
    if (vowelCore === 'oai' || vowelCore === 'oay') return 1; // a

    // If any vowel has a modifier mark (ă, â, ê, ô, ơ, ư), prefer it
    const modifiedIdx = [...vowelCore].findIndex((ch) =>
      ['ă', 'â', 'ê', 'ô', 'ơ', 'ư'].includes(ch)
    );
    if (modifiedIdx !== -1) return modifiedIdx;

    // 2 vowels without coda: ia, ua, ưa, ai, ao, au, ay, oi, ui -> first vowel; oa, oe, uy -> second
    if (vowelCore.length === 2) {
      if (['oa', 'oe', 'uy'].includes(vowelCore)) return 1;
      return hasCoda ? 1 : 0;
    }

    // 3 vowels fallback: middle vowel
    return 1;
  }

  function applyToneToRhyme(vowelCore, coda, toneKey) {
    const toneIdx = TONE_KEYS.indexOf(toneKey);
    if (toneIdx <= 0) return vowelCore + coda;

    const targetIdx = getToneTargetIndex(vowelCore, Boolean(coda));
    const chars = [...vowelCore];
    const baseChar = chars[targetIdx];
    if (VOWEL_TONE_TABLE[baseChar]) {
      chars[targetIdx] = VOWEL_TONE_TABLE[baseChar][toneIdx];
    }
    return chars.join('') + coda;
  }

  function buildSyllable(onset, rhymeSpec, toneKey) {
    const { vowelCore, coda, checkedOnly } = rhymeSpec;
    // Checked codas (c, ch, p, t) in Vietnamese only take sắc or nặng!
    let effectiveTone = toneKey;
    let toneAdjustedNote = '';
    if (checkedOnly && toneKey !== 'sac' && toneKey !== 'nang') {
      effectiveTone = 'sac';
      toneAdjustedNote = 'Words ending in -c, -p, -t, -ch only take Sắc or Nặng!';
    }

    const { actualOnset, spellingNote } = adjustOnsetSpelling(onset, vowelCore);
    const tonedRhyme = applyToneToRhyme(vowelCore, coda, effectiveTone);
    const word = actualOnset + tonedRhyme;

    return {
      word,
      actualOnset,
      tonedRhyme,
      effectiveTone,
      spellingNote,
      toneAdjustedNote
    };
  }

  global.DocVui = global.DocVui || {};
  global.DocVui.Phonetics = {
    TONE_INFO,
    TONE_KEYS,
    VOWEL_CUES,
    analyzeVietnameseWord,
    buildSyllable,
    applyToneToRhyme,
    stripToneAndExtract
  };
})(window);
