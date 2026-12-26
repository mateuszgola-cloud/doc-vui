(function (global) {
  'use strict';

  const VOWEL_FAMILIES = [
    {
      id: 'a-family',
      title: 'a / ă / â',
      subtitle: 'The Open & Short "Ah / Uh" Trio',
      tip: 'Look at the top hat: bare "a" is long, smiley bowl "ă" is quick & snappy, pointy hat "â" shifts to a short "uh".',
      vowels: [
        {
          char: 'a',
          label: 'Long "ah"',
          speakText: 'a',
          mouthCue: 'Open wide & relaxed — like "ah" in "father". Hold it smoothly.',
          shapeIcon: 'wide-open',
          words: [
            { vi: 'ba', en: 'dad' },
            { vi: 'má', en: 'mom (Southern)' },
            { vi: 'nhà', en: 'home / house' },
            { vi: 'cá', en: 'fish' }
          ]
        },
        {
          char: 'ă',
          label: 'Short snappy "ah"',
          speakText: 'á, ăn',
          mouthCue: 'Same open mouth as "a", but cut it short! Always ends with a consonant.',
          shapeIcon: 'short-open',
          words: [
            { vi: 'ăn', en: 'eat' },
            { vi: 'mắt', en: 'eye' },
            { vi: 'tắm', en: 'bath / shower' },
            { vi: 'nắng', en: 'sunny' }
          ]
        },
        {
          char: 'â',
          label: 'Short "uh"',
          speakText: 'ớ, ân',
          mouthCue: 'Relaxed lips, middle of mouth — short "uh" like "cup". Always has an ending consonant.',
          shapeIcon: 'mid-relaxed',
          words: [
            { vi: 'chân', en: 'foot / leg' },
            { vi: 'gần', en: 'near / close' },
            { vi: 'mâm', en: 'dining tray' },
            { vi: 'cân', en: 'scale / weigh' }
          ]
        }
      ]
    },
    {
      id: 'e-family',
      title: 'e / ê',
      subtitle: 'Wide Smile vs. Clean Hat',
      tip: 'Bare "e" opens wide like "bed". Put the hat on "ê" and tighten your lips into a clean "ay".',
      vowels: [
        {
          char: 'e',
          label: 'Wide "eh"',
          speakText: 'e',
          mouthCue: 'Drop your jaw slightly and smile wide — like "eh" in "bed".',
          shapeIcon: 'wide-smile',
          words: [
            { vi: 'mẹ', en: 'mom' },
            { vi: 'em', en: 'younger sibling' },
            { vi: 'bé', en: 'little one' },
            { vi: 'xe', en: 'car / motorbike' }
          ]
        },
        {
          char: 'ê',
          label: 'Clean "ay"',
          speakText: 'ê',
          mouthCue: 'Tighter lips, higher tongue — like "ay" in "say", without drifting into "ee".',
          shapeIcon: 'tight-smile',
          words: [
            { vi: 'bếp', en: 'kitchen' },
            { vi: 'ghế', en: 'chair' },
            { vi: 'đêm', en: 'night' },
            { vi: 'tết', en: 'Lunar New Year' }
          ]
        }
      ]
    },
    {
      id: 'o-family',
      title: 'o / ô / ơ',
      subtitle: 'Three Shades of "O"',
      tip: 'Bare "o" is tall & open ("aw"). Hat "ô" is a tight circle ("oh"). Beard/hook "ơ" drops the lip rounding completely ("uh").',
      vowels: [
        {
          char: 'o',
          label: 'Open "aw"',
          speakText: 'o',
          mouthCue: 'Tall, relaxed oval lips — like "aw" in "law".',
          shapeIcon: 'open-oval',
          words: [
            { vi: 'con', en: 'child / I (to parents)' },
            { vi: 'ngon', en: 'delicious' },
            { vi: 'nóng', en: 'hot' },
            { vi: 'chó', en: 'dog' }
          ]
        },
        {
          char: 'ô',
          label: 'Tight "oh"',
          speakText: 'ô',
          mouthCue: 'Firmly rounded small circle — pure "oh" like "go", no "oo" tail.',
          shapeIcon: 'tight-round',
          words: [
            { vi: 'tô', en: 'big bowl (Southern)' },
            { vi: 'cô', en: 'auntie / miss' },
            { vi: 'ông', en: 'grandpa' },
            { vi: 'hộp', en: 'box / container' }
          ]
        },
        {
          char: 'ơ',
          label: 'Flat-lip "uh"',
          speakText: 'ơ',
          mouthCue: 'Relax lips completely flat (NO circle!) and say "uh" like "her" without the "r".',
          shapeIcon: 'unrounded',
          words: [
            { vi: 'cơm', en: 'cooked rice' },
            { vi: 'phở', en: 'pho noodles' },
            { vi: 'chợ', en: 'market' },
            { vi: 'bơ', en: 'avocado / butter' }
          ]
        }
      ]
    },
    {
      id: 'u-family',
      title: 'u / ư',
      subtitle: 'Kissing Lips vs. Grinning "Oo"',
      tip: 'This pair unlocks "mưa", "sữa", and "nước"! Keep your tongue in the "oo" spot, then pull your lips back into a grin to get "ư".',
      vowels: [
        {
          char: 'u',
          label: 'Rounded "oo"',
          speakText: 'u',
          mouthCue: 'Push lips forward into a tight kiss — like "oo" in "food".',
          shapeIcon: 'kiss-lips',
          words: [
            { vi: 'ngủ', en: 'sleep' },
            { vi: 'chú', en: 'uncle' },
            { vi: 'bún', en: 'rice vermicelli' },
            { vi: 'tủ', en: 'fridge / cabinet' }
          ]
        },
        {
          char: 'ư',
          label: 'Grinning "oo"',
          speakText: 'ư',
          mouthCue: 'Smile flat (show teeth slightly!) while trying to say "oo" in the back of your throat.',
          shapeIcon: 'grin-back',
          words: [
            { vi: 'sữa', en: 'milk' },
            { vi: 'dưa', en: 'melon' },
            { vi: 'từ', en: 'word / from' },
            { vi: 'chữ', en: 'letter / writing' }
          ]
        }
      ]
    },
    {
      id: 'i-family',
      title: 'i / y',
      subtitle: 'Bright "Ee" Twins',
      tip: 'Good news: "i" and "y" sound identical in everyday Southern reading! "y" appears solo ("y tế"), in "yêu", and at word endings ("tay", "mấy", "ly").',
      vowels: [
        {
          char: 'i',
          label: 'Bright "ee"',
          speakText: 'i',
          mouthCue: 'Pull the corners of your mouth wide — crisp "ee" like "see".',
          shapeIcon: 'bright-smile',
          words: [
            { vi: 'đi', en: 'go' },
            { vi: 'chị', en: 'older sister' },
            { vi: 'thịt', en: 'meat' },
            { vi: 'mì', en: 'noodles' }
          ]
        },
        {
          char: 'y',
          label: 'Same "ee" sound',
          speakText: 'y, ly',
          mouthCue: 'Exact same bright "ee" smile as "i" — just a spelling twin.',
          shapeIcon: 'bright-smile',
          words: [
            { vi: 'ly', en: 'cup / glass (Southern)' },
            { vi: 'yêu', en: 'love' },
            { vi: 'tay', en: 'hand / arm' },
            { vi: 'mấy', en: 'how many' }
          ]
        }
      ]
    }
  ];

  const TONES_CHEATSHEET = [
    {
      key: 'ngang',
      name: 'Ngang',
      symbol: '—',
      examplePair: 'ma',
      pairMeaning: 'ghost',
      homeWord: 'ba',
      homeMeaning: 'dad',
      cue: 'Level & calm mid-high pitch',
      svgPath: 'M 8 20 L 56 20',
      merged: false
    },
    {
      key: 'sac',
      name: 'Sắc',
      symbol: '´',
      examplePair: 'má',
      pairMeaning: 'mom / cheek',
      homeWord: 'cá',
      homeMeaning: 'fish',
      cue: 'Quick bright rise upward',
      svgPath: 'M 8 28 Q 32 22 56 8',
      merged: false
    },
    {
      key: 'huyen',
      name: 'Huyền',
      symbol: '`',
      examplePair: 'mà',
      pairMeaning: 'but',
      homeWord: 'bà',
      homeMeaning: 'grandma',
      cue: 'Warm, relaxed downward glide',
      svgPath: 'M 8 18 Q 32 24 56 32',
      merged: false
    },
    {
      key: 'hoi',
      name: 'Hỏi',
      symbol: '̉',
      examplePair: 'mả',
      pairMeaning: 'tomb',
      homeWord: 'ngủ',
      homeMeaning: 'sleep',
      cue: 'Dip down, then curve up smoothly',
      svgPath: 'M 8 18 Q 28 36 56 12',
      merged: true
    },
    {
      key: 'nga',
      name: 'Ngã',
      symbol: '~',
      examplePair: 'mã',
      pairMeaning: 'code / horse',
      homeWord: 'sữa',
      homeMeaning: 'milk',
      cue: 'Southern merge! Same dip-and-rise as Hỏi',
      svgPath: 'M 8 18 Q 28 36 56 12',
      merged: true
    },
    {
      key: 'nang',
      name: 'Nặng',
      symbol: '.',
      examplePair: 'mạ',
      pairMeaning: 'rice seedling',
      homeWord: 'mẹ',
      homeMeaning: 'mom',
      cue: 'Low, grounded, gentle drop',
      svgPath: 'M 8 24 Q 32 34 56 30',
      merged: false
    }
  ];

  const VOWEL_BLENDS = [
    {
      id: 'uo-horn',
      parts: ['ư', 'ơ'],
      result: 'ươ',
      sampleSpeak: 'nước',
      rule: 'Used whenever a final consonant closes the word (-c, -ng, -n, -m, -t, -p). Tone ALWAYS sits on ơ!',
      southernTip: 'Start grinning (ư), relax into flat "uh" (ơ), then land on the ending consonant.',
      examples: [
        { vi: 'nước', en: 'water' },
        { vi: 'thương', en: 'love / cherish' },
        { vi: 'đường', en: 'sugar / road' },
        { vi: 'vườn', en: 'garden' }
      ]
    },
    {
      id: 'ua-horn',
      parts: ['ư', 'a'],
      result: 'ưa',
      sampleSpeak: 'mưa',
      rule: 'The open-ending twin of "ươ" — used when NO consonant follows! Tone sits on ư.',
      southernTip: 'Slide from flat-lip "ư" straight open into "a".',
      examples: [
        { vi: 'mưa', en: 'rain' },
        { vi: 'sữa', en: 'milk' },
        { vi: 'trưa', en: 'noon' },
        { vi: 'chưa', en: 'not yet' }
      ]
    },
    {
      id: 'ie',
      parts: ['i', 'ê'],
      result: 'iê',
      sampleSpeak: 'tiếng',
      rule: 'Used before a closing consonant (and spells "ia" when open like "mía"). Tone ALWAYS sits on ê!',
      southernTip: 'Bright "ee" gliding right into clean "ay".',
      examples: [
        { vi: 'tiếng', en: 'language / sound' },
        { vi: 'biết', en: 'know' },
        { vi: 'miền', en: 'region' },
        { vi: 'tiền', en: 'money' }
      ]
    },
    {
      id: 'uo-hat',
      parts: ['u', 'ô'],
      result: 'uô',
      sampleSpeak: 'muốn',
      rule: 'Used before a closing consonant (and spells "ua" when open like "mua"). Tone ALWAYS sits on ô!',
      southernTip: 'Keep lips rounded as you glide from "oo" into "oh".',
      examples: [
        { vi: 'muốn', en: 'want' },
        { vi: 'buồn', en: 'sad / sleepy' },
        { vi: 'uống', en: 'drink' },
        { vi: 'cuốn', en: 'roll / book classifier' }
      ]
    },
    {
      id: 'oi-horn',
      parts: ['ơ', 'i'],
      result: 'ơi',
      sampleSpeak: 'chơi',
      rule: 'Super common everyday Southern ending! Tone sits on ơ.',
      southernTip: 'Relaxed flat "uh" flicking briskly to "ee".',
      examples: [
        { vi: 'chơi', en: 'play' },
        { vi: 'mới', en: 'new / just now' },
        { vi: 'trời', en: 'sky / oh my!' },
        { vi: 'hơi', en: 'a bit / steam' }
      ]
    },
    {
      id: 'uoi-hat',
      parts: ['u', 'ô', 'i'],
      result: 'uôi',
      sampleSpeak: 'chuối',
      rule: '3-vowel glide: starts rounded (u → ô) and opens into bright "i". Tone ALWAYS sits on ô!',
      southernTip: 'Say it in one smooth breath: "oo-oh-ee".',
      examples: [
        { vi: 'chuối', en: 'banana' },
        { vi: 'cuối', en: 'end / last' },
        { vi: 'buổi', en: 'session / time of day' },
        { vi: 'muối', en: 'salt' }
      ]
    },
    {
      id: 'uoi-horn',
      parts: ['ư', 'ơ', 'i'],
      result: 'ươi',
      sampleSpeak: 'cười',
      rule: 'The unrounded cousin of "uôi"! Keep lips flat through ư → ơ → i. Tone ALWAYS sits on ơ!',
      southernTip: 'Don\'t round your lips — keep a relaxed smile all the way across!',
      examples: [
        { vi: 'cười', en: 'laugh / smile' },
        { vi: 'bưởi', en: 'pomelo' },
        { vi: 'tươi', en: 'fresh' },
        { vi: 'người', en: 'person' }
      ]
    },
    {
      id: 'oai',
      parts: ['o', 'a', 'i'],
      result: 'oai',
      sampleSpeak: 'xoài',
      rule: 'Quick "w"-like lip round into "ai". Tone sits on a.',
      southernTip: 'Sounds like English "why" with a clean consonant in front.',
      examples: [
        { vi: 'xoài', en: 'mango' },
        { vi: 'ngoại', en: 'maternal grandma/pa' },
        { vi: 'ngoài', en: 'outside' },
        { vi: 'thoải', en: 'relaxed (thoải mái)' }
      ]
    },
    {
      id: 'ieu',
      parts: ['i', 'ê', 'u'],
      result: 'iêu',
      sampleSpeak: 'hiểu',
      rule: '3-vowel glide from bright "i" to rounded "u" (spelled "yêu" with no onset). Tone sits on ê!',
      southernTip: 'Flows naturally like "ee-eh-oo" in one quick beat.',
      examples: [
        { vi: 'hiểu', en: 'understand' },
        { vi: 'nhiều', en: 'a lot / many' },
        { vi: 'chiều', en: 'afternoon' },
        { vi: 'yêu', en: 'love' }
      ]
    },
    {
      id: 'uye',
      parts: ['u', 'y', 'ê'],
      result: 'uyê',
      sampleSpeak: 'chuyện',
      rule: 'Always followed by -n or -t (chuyện, quyết, truyền). Tone sits on ê!',
      southernTip: 'Quick "w" lip-round + "ee-en" — super common in storybooks & news.',
      examples: [
        { vi: 'chuyện', en: 'story / matter' },
        { vi: 'quyết', en: 'decide' },
        { vi: 'thuyền', en: 'boat' },
        { vi: 'khuyên', en: 'advise' }
      ]
    }
  ];

  // Interactive "Build & Hear" (Ghép Vần) options
  const BUILDER_ONSETS = [
    { value: '', label: '—', note: 'No starting consonant' },
    { value: 'b', label: 'b', note: 'Soft "b" like English' },
    { value: 'c', label: 'c/k', note: 'Crisp "k" (spells k before i, e, ê)' },
    { value: 'ch', label: 'ch', note: 'Clean "ch" (un-aspirated)' },
    { value: 'd', label: 'd', note: 'Southern "y" as in "yes"' },
    { value: 'đ', label: 'đ', note: 'Firm "d" as in "dad"' },
    { value: 'h', label: 'h', note: 'Light "h" as in "home"' },
    { value: 'l', label: 'l', note: 'Clear "l"' },
    { value: 'm', label: 'm', note: 'Warm "m"' },
    { value: 'n', label: 'n', note: 'Clear "n"' },
    { value: 'ng', label: 'ng', note: 'Like "ng" in "sing" (ngh before i,e,ê)' },
    { value: 'nh', label: 'nh', note: 'Like "ny" in "canyon"' },
    { value: 'ph', label: 'ph', note: 'Clean "f" as in "pho"' },
    { value: 't', label: 't', note: 'Crisp "t" (no puff of air)' },
    { value: 'th', label: 'th', note: 'Breathy "t" like English "top"' },
    { value: 'tr', label: 'tr', note: 'Gentle curled Southern "tr/ch"' },
    { value: 'v', label: 'v', note: 'Soft Southern "v/y"' },
    { value: 'x', label: 'x', note: 'Clean "s" as in "sun"' }
  ];

  const BUILDER_RHYMES = [
    { id: 'ua-horn', label: 'ưa', vowelCore: 'ưa', coda: '', checkedOnly: false },
    { id: 'uoc', label: 'ươc', vowelCore: 'ươ', coda: 'c', checkedOnly: true },
    { id: 'uong', label: 'ương', vowelCore: 'ươ', coda: 'ng', checkedOnly: false },
    { id: 'uoi-horn', label: 'ươi', vowelCore: 'ươi', coda: '', checkedOnly: false },
    { id: 'uoi-hat', label: 'uôi', vowelCore: 'uôi', coda: '', checkedOnly: false },
    { id: 'uon', label: 'uôn', vowelCore: 'uô', coda: 'n', checkedOnly: false },
    { id: 'ien', label: 'iên', vowelCore: 'iê', coda: 'n', checkedOnly: false },
    { id: 'ieng', label: 'iêng', vowelCore: 'iê', coda: 'ng', checkedOnly: false },
    { id: 'ieu', label: 'iêu', vowelCore: 'iêu', coda: '', checkedOnly: false },
    { id: 'oi-horn', label: 'ơi', vowelCore: 'ơi', coda: '', checkedOnly: false },
    { id: 'oai', label: 'oai', vowelCore: 'oai', coda: '', checkedOnly: false },
    { id: 'an-breve', label: 'ăn', vowelCore: 'ă', coda: 'n', checkedOnly: false },
    { id: 'an-hat', label: 'ân', vowelCore: 'â', coda: 'n', checkedOnly: false },
    { id: 'om-horn', label: 'ơm', vowelCore: 'ơ', coda: 'm', checkedOnly: false },
    { id: 'ep-hat', label: 'êp', vowelCore: 'ê', coda: 'p', checkedOnly: true },
    { id: 'a', label: 'a', vowelCore: 'a', coda: '', checkedOnly: false }
  ];

  // Dictionary of real everyday words produced by the builder (plus shuffle presets!)
  const REAL_WORD_GLOSSARY = {
    'mưa': 'rain',
    'dưa': 'melon / pickled veggies',
    'trưa': 'noon / lunchtime',
    'chưa': 'not yet',
    'cưa': 'saw (tool)',
    'lưa': 'sparse',
    'xưa': 'long ago',
    'nữa': 'more / again',
    'bữa': 'meal / day (Southern)',
    'chữa': 'heal / fix',
    'vừa': 'just right / just now',
    'dừa': 'coconut',
    'lừa': 'donkey / trick',
    'thừa': 'leftover',
    'ngứa': 'itchy',
    'hứa': 'promise',
    'dứa': 'pineapple',
    'nước': 'water / country',
    'được': 'okay / can / able',
    'bước': 'step',
    'trước': 'before / in front',
    'lược': 'comb',
    'thước': 'ruler',
    'cước': 'shipping fee / fishing line',
    'ngược': 'backwards / opposite',
    'thương': 'love / cherish',
    'đường': 'sugar / road',
    'hương': 'scent / incense',
    'lương': 'salary',
    'nương': 'lean on / terrace field',
    'phương': 'direction / method',
    'trường': 'school',
    'tường': 'wall',
    'vương': 'king / cling',
    'xương': 'bone',
    'chương': 'chapter',
    'dương': 'ocean / sun',
    'cười': 'laugh / smile',
    'bưởi': 'pomelo',
    'tươi': 'fresh',
    'người': 'person',
    'mười': 'ten',
    'tưới': 'water (plants)',
    'dưới': 'under / below',
    'cưới': 'marry / wedding',
    'lưới': 'net',
    'lười': 'lazy',
    'chuối': 'banana',
    'cuối': 'end / final',
    'buổi': 'session / time of day',
    'muối': 'salt',
    'tuổi': 'age',
    'nuôi': 'raise / nurture',
    'đuổi': 'chase',
    'đuôi': 'tail',
    'chuỗi': 'string / series',
    'muỗi': 'mosquito',
    'suối': 'stream / creek',
    'muốn': 'want',
    'buồn': 'sad / sleepy',
    'cuốn': 'roll / book',
    'luôn': 'always / right away',
    'buôn': 'trade / sell',
    'tuôn': 'pour out',
    'muộn': 'late',
    'tiền': 'money',
    'miền': 'region',
    'biển': 'ocean / beach',
    'hiền': 'gentle / kind',
    'kiến': 'ant',
    'tiến': 'move forward',
    'liền': 'immediately / connected',
    'viên': 'pill / member',
    'điền': 'fill in',
    'điện': 'electricity / phone',
    'tiện': 'convenient',
    'tiếng': 'language / sound / hour',
    'miếng': 'piece / bite',
    'kiêng': 'avoid (food/habit)',
    'liêng': 'sacred',
    'hiểu': 'understand',
    'nhiều': 'a lot / many',
    'chiều': 'afternoon',
    'kiểu': 'style / type',
    'tiểu': 'small / elementary',
    'biểu': 'tell / show (Southern)',
    'điều': 'thing / matter',
    'diều': 'kite',
    'tiêu': 'black pepper / spend',
    'thiếu': 'missing / lack',
    'chơi': 'play',
    'mới': 'new / just now',
    'trời': 'sky / weather',
    'hơi': 'a little / steam',
    'bơi': 'swim',
    'nơi': 'place',
    'tới': 'arrive / reach (Southern)',
    'đợi': 'wait',
    'lời': 'words / profit',
    'đời': 'life',
    'với': 'with',
    'ngợi': 'praise',
    'xoài': 'mango',
    'ngoại': 'maternal grandparent',
    'ngoài': 'outside',
    'hoài': 'constantly (Southern!)',
    'loài': 'species',
    'toại': 'satisfied',
    'ăn': 'eat',
    'chăn': 'blanket / herd',
    'khăn': 'towel / scarf',
    'ngắn': 'short',
    'mặn': 'salty',
    'bắn': 'shoot',
    'cắn': 'bite',
    'nặn': 'mold / squeeze',
    'tắt': 'turn off',
    'chân': 'foot / leg',
    'gần': 'near',
    'cân': 'weigh / scale',
    'cần': 'need',
    'lần': 'time / occasion',
    'tần': 'frequency',
    'bận': 'busy',
    'giận': 'angry',
    'nhận': 'receive',
    'thân': 'close / body',
    'vân': 'pattern / cloud',
    'cơm': 'cooked rice',
    'thơm': 'fragrant / pineapple (Southern!)',
    'bơm': 'pump',
    'nơm': 'bamboo fish trap',
    'bếp': 'kitchen / stove',
    'nếp': 'sticky rice',
    'xếp': 'fold / stack',
    'tệp': 'file / folder',
    'ba': 'dad / three',
    'má': 'mom (Southern)',
    'bà': 'grandma',
    'cá': 'fish',
    'nhà': 'house / home',
    'cha': 'father',
    'chả': 'Vietnamese pork roll',
    'lá': 'leaf',
    'trà': 'tea',
    'trả': 'pay / return',
    'hoa': 'flower',
    'hòa': 'harmony',
    'xa': 'far',
    'da': 'skin',
    'dạ': 'yes (polite Southern!)',
    'mạ': 'rice seedling',
    'hà': 'river',
    'ngã': 'fall / intersection',
    'ngà': 'ivory'
  };

  const BUILDER_PRESETS = [
    { onset: 'n', rhymeId: 'uoc', tone: 'sac' },      // nước
    { onset: 'th', rhymeId: 'uong', tone: 'ngang' },  // thương
    { onset: 'ch', rhymeId: 'uoi-hat', tone: 'sac' }, // chuối
    { onset: 'c', rhymeId: 'uoi-horn', tone: 'huyen' }, // cười
    { onset: 'b', rhymeId: 'uoi-horn', tone: 'hoi' }, // bưởi
    { onset: 't', rhymeId: 'ieng', tone: 'sac' },     // tiếng
    { onset: 'm', rhymeId: 'uon', tone: 'sac' },      // muốn
    { onset: 'x', rhymeId: 'oai', tone: 'huyen' },    // xoài
    { onset: 'ng', rhymeId: 'oai', tone: 'nang' },    // ngoại
    { onset: 'ch', rhymeId: 'oi-horn', tone: 'ngang' }, // chơi
    { onset: 'b', rhymeId: 'ep-hat', tone: 'sac' },   // bếp
    { onset: 'th', rhymeId: 'om-horn', tone: 'ngang' }, // thơm
    { onset: 'c', rhymeId: 'ien', tone: 'sac' },      // kiến (auto c->k!)
    { onset: 'h', rhymeId: 'ieu', tone: 'hoi' },      // hiểu
    { onset: 'd', rhymeId: 'ua-horn', tone: 'huyen' } // dừa
  ];

  // Audio Blend Quiz questions for Step 2 of 5-Min Daily Routine
  const QUIZ_POOL = [
    {
      word: 'nước',
      meaning: 'water',
      options: ['nước', 'nức', 'nuốc', 'nược'],
      hint: 'ươ (unrounded glide) + sắc tone on ơ.'
    },
    {
      word: 'mưa',
      meaning: 'rain',
      options: ['mưa', 'mua', 'mửa', 'mơ'],
      hint: 'Open ư + a (no ending consonant) + level ngang tone.'
    },
    {
      word: 'chuối',
      meaning: 'banana',
      options: ['chuối', 'chúi', 'chưới', 'chuồi'],
      hint: 'Rounded 3-vowel glide uôi + rising sắc on ô.'
    },
    {
      word: 'cười',
      meaning: 'laugh / smile',
      options: ['cười', 'cuồi', 'cửi', 'cưới'],
      hint: 'Flat-lip 3-vowel glide ươi + low falling huyền on ơ.'
    },
    {
      word: 'sữa',
      meaning: 'milk',
      options: ['sữa', 'sủa', 'xưa', 'sứa'],
      hint: 'Flat-lip ưa + dipping-rising ngã (sounds like hỏi in the South!).'
    },
    {
      word: 'bếp',
      meaning: 'kitchen',
      options: ['bếp', 'bẹp', 'bệp', 'bép'],
      hint: 'Clean tight ê + rising sắc tone.'
    },
    {
      word: 'tiếng',
      meaning: 'language / sound',
      options: ['tiếng', 'tính', 'tiềng', 'tướng'],
      hint: 'i + ê glide before -ng, rising sắc on ê.'
    },
    {
      word: 'muốn',
      meaning: 'want',
      options: ['muốn', 'mún', 'mướn', 'muộn'],
      hint: 'Rounded u + ô glide + rising sắc on ô.'
    },
    {
      word: 'bưởi',
      meaning: 'pomelo',
      options: ['bưởi', 'buổi', 'bửi', 'bươi'],
      hint: 'Unrounded ươi + dipping-rising hỏi on ơ.'
    },
    {
      word: 'phở',
      meaning: 'pho noodles',
      options: ['phở', 'phổ', 'phỏ', 'phờ'],
      hint: 'Flat-lip ơ + dipping-rising hỏi tone.'
    },
    {
      word: 'cơm',
      meaning: 'cooked rice',
      options: ['cơm', 'côm', 'com', 'cờm'],
      hint: 'Flat-lip ơ + level ngang tone.'
    },
    {
      word: 'xoài',
      meaning: 'mango',
      options: ['xoài', 'xài', 'xoại', 'soải'],
      hint: 'o + a + i glide + low falling huyền on a.'
    },
    {
      word: 'thương',
      meaning: 'love / cherish',
      options: ['thương', 'thường', 'thuông', 'thưng'],
      hint: 'Unrounded ươ + level ngang tone.'
    },
    {
      word: 'chơi',
      meaning: 'play',
      options: ['chơi', 'chôi', 'choi', 'chời'],
      hint: 'Flat-lip ơ + i + level ngang tone.'
    },
    {
      word: 'tô',
      meaning: 'large bowl (Southern)',
      options: ['tô', 'to', 'tơ', 'tố'],
      hint: 'Tightly rounded ô + level ngang tone.'
    },
    {
      word: 'mắt',
      meaning: 'eye',
      options: ['mắt', 'mát', 'mất', 'mặt'],
      hint: 'Short snappy ă + rising sắc tone.'
    },
    {
      word: 'hiểu',
      meaning: 'understand',
      options: ['hiểu', 'hiệu', 'hỉu', 'hiếu'],
      hint: '3-vowel glide iêu + dipping-rising hỏi on ê.'
    },
    {
      word: 'ngủ',
      meaning: 'sleep',
      options: ['ngủ', 'ngư', 'ngụ', 'ngù'],
      hint: 'Rounded u + dipping-rising hỏi tone.'
    },
    {
      word: 'buổi',
      meaning: 'time of day / session',
      options: ['buổi', 'bưởi', 'bùi', 'buối'],
      hint: 'Rounded 3-vowel glide uôi + hỏi on ô.'
    },
    {
      word: 'tắm',
      meaning: 'bath / shower',
      options: ['tắm', 'tám', 'tấm', 'tầm'],
      hint: 'Short snappy ă + rising sắc tone.'
    }
  ];

  // Karaoke Read-Along Passages (3 levels x 2 stories = 6 passages)
  const KARAOKE_LEVELS = [
    {
      id: 'home',
      label: 'Home & Kids',
      viLabel: 'Ở Nhà Với Con',
      badge: 'Level 1',
      desc: 'Warm everyday Southern kitchen & family phrases.'
    },
    {
      id: 'kids-book',
      label: "Children's Book",
      viLabel: 'Truyện Thiếu Nhi',
      badge: 'Level 2',
      desc: 'Storybook sentences packed with ươ, ưa, uôi, ươi blends.'
    },
    {
      id: 'news',
      label: 'News Bridge',
      viLabel: 'Đọc Tin Tức',
      badge: 'Level 3',
      desc: 'Smooth everyday articles to bridge into Vietnamese news.'
    }
  ];

  const KARAOKE_STORIES = [
    {
      id: 'home-breakfast',
      level: 'home',
      title: 'Bữa Sáng Ở Nhà',
      enTitle: 'Breakfast at Home',
      readTime: '1 min',
      focusBlends: ['ưa', 'ơ', 'ô', 'ươ'],
      sentences: [
        {
          vi: 'Sáng sớm, má nấu một tô phở thơm phức trong bếp.',
          en: 'Early in the morning, Mom cooks a fragrant bowl of pho in the kitchen.'
        },
        {
          vi: 'Ba rót ly sữa tươi mát cho con uống trước khi đi học.',
          en: 'Dad pours a cool glass of fresh milk for the child to drink before school.'
        },
        {
          vi: 'Con ăn một miếng rồi cười tươi: má nấu ngon quá trời!',
          en: 'The child takes a bite and smiles brightly: Mom, your cooking is so delicious!'
        },
        {
          vi: 'Cả nhà cùng uống nước trà ấm và nói chuyện vui vẻ.',
          en: 'The whole family drinks warm tea together and chats happily.'
        }
      ],
      glossary: {
        'sáng': 'morning',
        'sớm': 'early',
        'má': 'mom (Southern)',
        'nấu': 'cook',
        'một': 'one / a',
        'tô': 'big bowl (Southern)',
        'phở': 'pho noodle soup',
        'thơm': 'fragrant',
        'phức': 'richly aromatic',
        'trong': 'in / inside',
        'bếp': 'kitchen',
        'ba': 'dad',
        'rót': 'pour',
        'ly': 'glass / cup (Southern)',
        'sữa': 'milk',
        'tươi': 'fresh',
        'mát': 'cool / refreshing',
        'cho': 'for / give',
        'con': 'child',
        'uống': 'drink',
        'trước': 'before',
        'khi': 'when',
        'đi': 'go',
        'học': 'study / school',
        'ăn': 'eat',
        'miếng': 'bite / piece',
        'rồi': 'then / already',
        'cười': 'smile / laugh',
        'ngon': 'delicious',
        'quá': 'so / very',
        'trời': 'sky ("quá trời" = super, Southern!)',
        'cả': 'whole / all',
        'nhà': 'family / home',
        'cùng': 'together',
        'nước': 'water',
        'trà': 'tea',
        'ấm': 'warm',
        'và': 'and',
        'nói': 'speak / talk',
        'chuyện': 'story / chat',
        'vui': 'happy / fun',
        'vẻ': 'cheerful'
      }
    },
    {
      id: 'home-bedtime',
      level: 'home',
      title: 'Giờ Đi Ngủ Của Bé',
      enTitle: 'Bedtime for the Little One',
      readTime: '1 min',
      focusBlends: ['ă', 'ư', 'ươ', 'u'],
      sentences: [
        {
          vi: 'Tối rồi, bé đi tắm rửa sạch sẽ và đánh răng nha con.',
          en: 'It is night already — go take a clean bath and brush your teeth, sweetie.'
        },
        {
          vi: 'Bé chọn một cuốn truyện nhỏ có hình chú gấu dễ thương.',
          en: 'The little one picks a small storybook with a cute bear picture.'
        },
        {
          vi: 'Ba đọc chậm rãi từng chữ để bé nghe rõ tiếng Việt.',
          en: 'Dad reads each word slowly so the little one hears Vietnamese clearly.'
        },
        {
          vi: 'Má đắp chăn ấm rồi hôn lên trán: chúc con ngủ ngon!',
          en: 'Mom tucks in the warm blanket and kisses their forehead: good night, sweetie!'
        }
      ],
      glossary: {
        'tối': 'evening / night',
        'rồi': 'already',
        'bé': 'little one / toddler',
        'đi': 'go',
        'tắm': 'bathe / shower',
        'rửa': 'wash',
        'sạch': 'clean',
        'sẽ': 'tidy / neat',
        'và': 'and',
        'đánh': 'brush / hit',
        'răng': 'teeth',
        'nha': 'okay? (warm Southern particle)',
        'con': 'child / sweetie',
        'chọn': 'choose / pick',
        'một': 'one / a',
        'cuốn': 'book (classifier)',
        'truyện': 'story',
        'nhỏ': 'small',
        'có': 'have',
        'hình': 'picture',
        'chú': 'little / uncle',
        'gấu': 'bear',
        'dễ': 'easy',
        'thương': 'cute ("dễ thương") / love',
        'ba': 'dad',
        'đọc': 'read',
        'chậm': 'slowly',
        'rãi': 'unhurriedly',
        'từng': 'each / one by one',
        'chữ': 'word / letter',
        'để': 'so that',
        'nghe': 'listen / hear',
        'rõ': 'clearly',
        'tiếng': 'language / voice',
        'việt': 'Vietnamese',
        'má': 'mom (Southern)',
        'đắp': 'cover with blanket',
        'chăn': 'blanket',
        'ấm': 'warm',
        'hôn': 'kiss',
        'lên': 'onto / up',
        'trán': 'forehead',
        'chúc': 'wish',
        'ngủ': 'sleep',
        'ngon': 'well / sound (ngủ ngon)'
      }
    },
    {
      id: 'book-cat-rain',
      level: 'kids-book',
      title: 'Chú Mèo Mướp Dưới Cơn Mưa',
      enTitle: 'The Tabby Cat in the Rain',
      readTime: '1.5 min',
      focusBlends: ['ươ', 'ưa', 'uôi', 'ươi'],
      sentences: [
        {
          vi: 'Buổi chiều hôm ấy, trời bỗng đổ một cơn mưa rào mát lạnh.',
          en: 'That afternoon, the sky suddenly poured a cool rain shower.'
        },
        {
          vi: 'Chú mèo mướp chạy vội dưới mái hiên để bộ lông không bị ướt.',
          en: 'The tabby cat hurried under the porch roof so its fur would not get wet.'
        },
        {
          vi: 'Mèo nhìn những giọt nước rơi tí tách trên lá chuối xanh tươi.',
          en: 'The cat watched the raindrops fall pitter-patter on the fresh green banana leaves.'
        },
        {
          vi: 'Khi cầu vồng hiện ra, chú bước nhẹ ra sân và kêu meo meo thật vui.',
          en: 'When the rainbow appeared, it stepped lightly into the yard and meowed happily.'
        }
      ],
      glossary: {
        'buổi': 'time of day',
        'chiều': 'afternoon',
        'hôm': 'day',
        'ấy': 'that',
        'trời': 'sky',
        'bỗng': 'suddenly',
        'đổ': 'pour',
        'một': 'a',
        'cơn': 'shower / gust (classifier)',
        'mưa': 'rain',
        'rào': 'downpour / shower',
        'mát': 'cool',
        'lạnh': 'chilly / cold',
        'chú': 'little (friendly animal title)',
        'mèo': 'cat',
        'mướp': 'tabby / striped',
        'chạy': 'run',
        'vội': 'hurriedly',
        'dưới': 'under',
        'mái': 'roof',
        'hiên': 'porch / veranda',
        'để': 'so that',
        'bộ': 'coat / set',
        'lông': 'fur',
        'không': 'not',
        'bị': 'get / experience',
        'ướt': 'wet',
        'nhìn': 'look at / watch',
        'những': 'plural marker',
        'giọt': 'drop',
        'nước': 'water',
        'rơi': 'fall',
        'tí': 'pitter',
        'tách': 'patter',
        'trên': 'on / atop',
        'lá': 'leaf',
        'chuối': 'banana',
        'xanh': 'green',
        'tươi': 'fresh / vibrant',
        'khi': 'when',
        'cầu': 'bridge (cầu vồng = rainbow)',
        'vồng': 'arch / rainbow',
        'hiện': 'appear',
        'ra': 'out',
        'bước': 'step',
        'nhẹ': 'lightly / softly',
        'sân': 'yard',
        'và': 'and',
        'kêu': 'call / meow',
        'meo': 'meow',
        'thật': 'truly / really',
        'vui': 'happy'
      }
    },
    {
      id: 'book-grandma-garden',
      level: 'kids-book',
      title: 'Khu Vườn Của Bà Ngoại',
      enTitle: "Grandma's Garden",
      readTime: '1.5 min',
      focusBlends: ['oai', 'ươi', 'ươ', 'iê'],
      sentences: [
        {
          vi: 'Sau nhà bà ngoại có một khu vườn nhỏ đầy cây ăn trái.',
          en: 'Behind Grandma’s house is a little garden full of fruit trees.'
        },
        {
          vi: 'Cây xoài chín vàng ươm, còn cây bưởi thì trĩu quả ngọt lịm.',
          en: 'The mango tree is golden ripe, while the pomelo tree hangs heavy with sweet fruit.'
        },
        {
          vi: 'Mỗi buổi sáng, hai bà cháu cùng ra vườn tưới nước và ngắm bướm bay.',
          en: 'Every morning, Grandma and grandchild go out together to water plants and watch butterflies fly.'
        },
        {
          vi: 'Bà cười hiền rồi hái trái cây tươi cho cả nhà thưởng thức.',
          en: 'Grandma smiles gently and picks fresh fruit for the whole family to enjoy.'
        }
      ],
      glossary: {
        'sau': 'behind / after',
        'nhà': 'house',
        'bà': 'grandma',
        'ngoại': 'maternal (bà ngoại = maternal grandma)',
        'có': 'has / there is',
        'một': 'a',
        'khu': 'area / yard',
        'vườn': 'garden',
        'nhỏ': 'small',
        'đầy': 'full of',
        'cây': 'tree / plant',
        'ăn': 'eat',
        'trái': 'fruit (Southern!)',
        'xoài': 'mango',
        'chín': 'ripe',
        'vàng': 'yellow / golden',
        'ươm': 'bright golden',
        'còn': 'while / still',
        'bưởi': 'pomelo',
        'thì': 'then / as for',
        'trĩu': 'heavy-laden',
        'quả': 'fruit',
        'ngọt': 'sweet',
        'lịm': 'syrupy sweet',
        'mỗi': 'every',
        'buổi': 'session / time of day',
        'sáng': 'morning',
        'hai': 'two',
        'cháu': 'grandchild',
        'cùng': 'together',
        'ra': 'go out',
        'tưới': 'water (plants)',
        'nước': 'water',
        'và': 'and',
        'ngắm': 'admire / watch',
        'bướm': 'butterfly',
        'bay': 'fly',
        'cười': 'smile',
        'hiền': 'gentle / kind',
        'rồi': 'then',
        'hái': 'pick (fruit)',
        'tươi': 'fresh',
        'cho': 'for',
        'cả': 'whole',
        'thưởng': 'enjoy ("thưởng thức")',
        'thức': 'savor'
      }
    },
    {
      id: 'news-floating-market',
      level: 'news',
      title: 'Cuối Tuần Tại Chợ Nổi Miền Tây',
      enTitle: 'Weekend at the Mekong Floating Market',
      readTime: '2 min',
      focusBlends: ['uôi', 'iê', 'ươ', 'ươi'],
      sentences: [
        {
          vi: 'Từ năm giờ sáng, chợ nổi miền Tây đã rộn ràng tiếng máy ghe trên mặt sông.',
          en: 'Since five in the morning, the Mekong floating market has buzzed with boat engines on the river.'
        },
        {
          vi: 'Nhiều chiếc xuồng chở đầy trái cây tươi như xoài, bưởi, dừa và dưa hấu.',
          en: 'Many small boats carry loads of fresh fruit like mango, pomelo, coconut, and watermelon.'
        },
        {
          vi: 'Du khách có thể thưởng thức tô hủ tiếu nóng hổi và ly cà phê sữa đá ngay trên sông.',
          en: 'Visitors can enjoy a steaming bowl of hu tieu noodles and iced milk coffee right on the river.'
        },
        {
          vi: 'Nụ cười thân thiện của người dân nơi đây luôn để lại ấn tượng khó quên.',
          en: 'The friendly smiles of the local people here always leave an unforgettable impression.'
        }
      ],
      glossary: {
        'từ': 'from / since',
        'năm': 'five',
        'giờ': 'o’clock / hour',
        'sáng': 'morning',
        'chợ': 'market',
        'nổi': 'floating',
        'miền': 'region',
        'tây': 'west (Miền Tây = Mekong Delta)',
        'đã': 'already (past tense)',
        'rộn': 'bustling ("rộn ràng")',
        'ràng': 'lively',
        'tiếng': 'sound / voice',
        'máy': 'engine / machine',
        'ghe': 'wooden boat (Southern)',
        'trên': 'on',
        'mặt': 'surface / face',
        'sông': 'river',
        'nhiều': 'many',
        'chiếc': 'classifier for boats',
        'xuồng': 'small sampan boat (Southern)',
        'chở': 'carry / transport',
        'đầy': 'full of',
        'trái': 'fruit (Southern)',
        'cây': 'plant / fruit',
        'tươi': 'fresh',
        'như': 'such as / like',
        'xoài': 'mango',
        'bưởi': 'pomelo',
        'dừa': 'coconut',
        'và': 'and',
        'dưa': 'melon',
        'hấu': 'watermelon (dưa hấu)',
        'du': 'travel (du khách = tourist)',
        'khách': 'guest / visitor',
        'có': 'can ("có thể")',
        'thể': 'able to',
        'thưởng': 'enjoy',
        'thức': 'savor',
        'tô': 'bowl (Southern)',
        'hủ': 'hu tieu (Southern noodle soup)',
        'tiếu': 'noodles',
        'nóng': 'hot',
        'hổi': 'steaming hot',
        'ly': 'glass (Southern)',
        'cà': 'coffee ("cà phê")',
        'phê': 'coffee',
        'sữa': 'milk',
        'đá': 'ice',
        'ngay': 'right / directly',
        'nụ': 'bud (nụ cười = smile)',
        'cười': 'smile',
        'thân': 'friendly',
        'thiện': 'kind / warm',
        'của': 'of',
        'người': 'people',
        'dân': 'residents / locals',
        'nơi': 'place',
        'đây': 'here',
        'luôn': 'always',
        'để': 'leave',
        'lại': 'behind',
        'ấn': 'impression ("ấn tượng")',
        'tượng': 'image',
        'khó': 'hard to',
        'quên': 'forget'
      }
    },
    {
      id: 'news-bilingual-kids',
      level: 'news',
      title: 'Thói Quen Đọc Tiếng Việt Mỗi Ngày',
      enTitle: 'A Daily Vietnamese Reading Habit',
      readTime: '2 min',
      focusBlends: ['iê', 'uyê', 'ươ', 'uô'],
      sentences: [
        {
          vi: 'Nhiều gia đình Việt tại Mỹ đang tạo thói quen đọc sách song ngữ mỗi buổi tối.',
          en: 'Many Vietnamese families in the US are building a habit of reading bilingual books every evening.'
        },
        {
          vi: 'Chỉ cần năm phút luyện nguyên âm và ghép vần, việc đọc trở nên nhẹ nhàng hơn nhiều.',
          en: 'With just five minutes practicing vowels and blending, reading becomes much easier.'
        },
        {
          vi: 'Khi cha mẹ đọc to và kể chuyện bằng giọng miền Nam, trẻ sẽ nghe quen và nhớ từ nhanh.',
          en: 'When parents read aloud and tell stories in a Southern accent, kids get used to the sounds and remember words fast.'
        },
        {
          vi: 'Giữ gìn tiếng Việt không chỉ giúp đọc hiểu tin tức mà còn gắn kết yêu thương trong gia đình.',
          en: 'Keeping Vietnamese alive not only helps you read the news, it also deepens family love and connection.'
        }
      ],
      glossary: {
        'nhiều': 'many',
        'gia': 'family ("gia đình")',
        'đình': 'home / family',
        'việt': 'Vietnamese',
        'tại': 'in / at',
        'mỹ': 'the US / America',
        'đang': 'currently (-ing)',
        'tạo': 'build / create',
        'thói': 'habit ("thói quen")',
        'quen': 'familiar',
        'đọc': 'read',
        'sách': 'book',
        'song': 'dual ("song ngữ" = bilingual)',
        'ngữ': 'language',
        'mỗi': 'every',
        'buổi': 'time of day',
        'tối': 'evening',
        'chỉ': 'only / just',
        'cần': 'need',
        'năm': 'five',
        'phút': 'minutes',
        'luyện': 'practice',
        'nguyên': 'vowel ("nguyên âm")',
        'âm': 'sound',
        'và': 'and',
        'ghép': 'combine / blend',
        'vần': 'rhyme / syllable',
        'việc': 'act of / task',
        'trở': 'become ("trở nên")',
        'nên': 'become',
        'nhẹ': 'light / effortless',
        'nhàng': 'gentle',
        'hơn': 'more',
        'khi': 'when',
        'cha': 'father',
        'mẹ': 'mother',
        'to': 'aloud / loud',
        'kể': 'tell',
        'chuyện': 'stories',
        'bằng': 'in / using',
        'giọng': 'accent / voice',
        'miền': 'region',
        'nam': 'South',
        'trẻ': 'children',
        'sẽ': 'will',
        'nghe': 'hear',
        'nhớ': 'remember',
        'từ': 'words',
        'nhanh': 'quickly',
        'giữ': 'preserve / keep',
        'gìn': 'cherish / guard',
        'tiếng': 'language',
        'không': 'not',
        'giúp': 'help',
        'hiểu': 'understand',
        'tin': 'news ("tin tức")',
        'tức': 'news / info',
        'mà': 'but',
        'còn': 'also',
        'gắn': 'bond ("gắn kết")',
        'kết': 'connect',
        'yêu': 'love',
        'thương': 'affection / cherish',
        'trong': 'within / in'
      }
    }
  ];

  // Deterministic daily index so each day rotates warmup vowels, quiz items, & daily read!
  function getDaySeed() {
    const now = new Date();
    return now.getFullYear() * 366 + (now.getMonth() + 1) * 31 + now.getDate();
  }

  function getTodayWarmupVowels() {
    const allVowels = [];
    VOWEL_FAMILIES.forEach((fam) => {
      fam.vowels.forEach((v) => {
        allVowels.push(Object.assign({}, v, { familyTitle: fam.title }));
      });
    });
    const seed = getDaySeed();
    const picked = [];
    // Pick 5 distinct vowels spread across families for a rich 1-min warmup
    const step = 2;
    const start = seed % allVowels.length;
    for (let i = 0; i < 5; i++) {
      picked.push(allVowels[(start + i * step) % allVowels.length]);
    }
    return picked;
  }

  function getTodayQuizQuestions() {
    const seed = getDaySeed();
    const picked = [];
    const total = QUIZ_POOL.length;
    const start = (seed * 3) % total;
    for (let i = 0; i < 5; i++) {
      const item = QUIZ_POOL[(start + i * 3) % total];
      // Deterministic shuffle of options per item + day
      const opts = item.options.slice();
      for (let j = opts.length - 1; j > 0; j--) {
        const k = (seed + i * 7 + j * 11) % (j + 1);
        const tmp = opts[j];
        opts[j] = opts[k];
        opts[k] = tmp;
      }
      picked.push({
        word: item.word,
        meaning: item.meaning,
        options: opts,
        hint: item.hint
      });
    }
    return picked;
  }

  function getTodayStory() {
    const seed = getDaySeed();
    return KARAOKE_STORIES[seed % KARAOKE_STORIES.length];
  }

  global.DocVui = global.DocVui || {};
  global.DocVui.Data = {
    VOWEL_FAMILIES,
    TONES_CHEATSHEET,
    VOWEL_BLENDS,
    BUILDER_ONSETS,
    BUILDER_RHYMES,
    REAL_WORD_GLOSSARY,
    BUILDER_PRESETS,
    QUIZ_POOL,
    KARAOKE_LEVELS,
    KARAOKE_STORIES,
    getTodayWarmupVowels,
    getTodayQuizQuestions,
    getTodayStory
  };
})(window);
