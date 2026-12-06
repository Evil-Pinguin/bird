/* ============================================================
   Контент тренажёра «Зимующие птицы»
   Тема не зависит от движка: здесь только данные и уровни.
   ============================================================ */

const BIRDS = {
  tit: {
    id: 'tit',
    name: 'Синица',
    dim: 'Синичка',
    img: 'bird-tit',
    winter: true,
    yellow: true,
    red: false,
    big: false,
    food: 'seeds',
    voice: 'ono-tit',
  },
  sparrow: {
    id: 'sparrow',
    name: 'Воробей',
    dim: 'Воробушек',
    img: 'bird-sparrow',
    winter: true,
    yellow: false,
    red: false,
    big: false,
    food: 'seeds',
    voice: 'ono-sparrow',
  },
  bullfinch: {
    id: 'bullfinch',
    name: 'Снегирь',
    dim: 'Снегирёк',
    img: 'bird-bullfinch',
    winter: true,
    yellow: false,
    red: true,
    big: false,
    food: 'berries',
    voice: 'ono-bullfinch',
  },
  crow: {
    id: 'crow',
    name: 'Ворона',
    dim: 'Воронушка',
    img: 'bird-crow',
    winter: true,
    yellow: false,
    red: false,
    big: true,
    food: 'fat',
    voice: 'ono-crow',
  },
  magpie: {
    id: 'magpie',
    name: 'Сорока',
    dim: 'Сорока-белобока',
    img: 'bird-magpie',
    winter: true,
    yellow: false,
    red: false,
    big: true,
    food: 'fat',
    voice: 'ono-magpie',
  },
  dove: {
    id: 'dove',
    name: 'Голубь',
    dim: 'Голубок',
    img: 'bird-dove',
    winter: true,
    yellow: false,
    red: false,
    big: true,
    food: 'seeds',
    voice: 'ono-dove',
  },
  woodpecker: {
    id: 'woodpecker',
    name: 'Дятел',
    dim: 'Дятлик',
    img: 'bird-woodpecker',
    winter: true,
    yellow: false,
    red: true,
    big: true,
    food: 'seeds',
    voice: 'ono-woodpecker',
  },
  crossbill: {
    id: 'crossbill',
    name: 'Клёст',
    dim: 'Клестик',
    img: 'bird-crossbill',
    winter: true,
    yellow: false,
    red: true,
    big: false,
    food: 'seeds',
    voice: 'ono-crossbill',
  },
  goldfinch: {
    id: 'goldfinch',
    name: 'Щегол',
    dim: 'Щеголок',
    img: 'bird-goldfinch',
    winter: true,
    yellow: true,
    red: true,
    big: false,
    food: 'seeds',
    voice: 'ono-goldfinch',
  },
  nuthatch: {
    id: 'nuthatch',
    name: 'Поползень',
    dim: 'Поползенёк',
    img: 'bird-nuthatch',
    winter: true,
    yellow: false,
    red: false,
    big: false,
    food: 'seeds',
    voice: 'ono-nuthatch',
  },
  swallow: {
    id: 'swallow',
    name: 'Ласточка',
    dim: 'Ластушка',
    img: 'bird-swallow',
    winter: false,
    yellow: false,
    red: false,
    big: false,
    food: 'seeds',
    voice: 'ono-swallow',
  },
};

const BIRD_LIST = Object.values(BIRDS);
const WINTER_BIRDS = BIRD_LIST.filter((b) => b.winter);
const SHOWCASE_IDS = ['tit', 'sparrow', 'bullfinch', 'crow', 'magpie', 'dove', 'woodpecker', 'crossbill', 'goldfinch', 'swallow'];

const FOODS = {
  seeds: { id: 'seeds', name: 'Семечки', plural: 'Семечки', img: 'food-seeds' },
  berries: { id: 'berries', name: 'Ягодки', plural: 'Ягоды', img: 'food-berries' },
  fat: { id: 'fat', name: 'Сало', plural: 'Сало', img: 'food-fat' },
};

const FOOD_LIST = Object.values(FOODS);

const WORDS = {
  'w-tit': 'Синица',
  'w-sparrow': 'Воробей',
  'w-bullfinch': 'Снегирь',
  'w-crow': 'Ворона',
  'w-magpie': 'Сорока',
  'w-dove': 'Голубь',
  'w-woodpecker': 'Дятел',
  'w-crossbill': 'Клёст',
  'w-goldfinch': 'Щегол',
  'w-nuthatch': 'Поползень',
  'w-swallow': 'Ласточка',
  'w-sits': 'Сидит',
  'w-flies': 'Летит',
  'w-pecks': 'Клюёт',
  'w-caws': 'Каркает',
  'w-chirps': 'Чирикает',
  'w-picks': 'Долбит',
  'w-one': 'Одна',
  'w-two': 'Две',
  'w-three': 'Три',
  'w-four': 'Четыре',
  'w-five': 'Пять',
  'w-tit-count': 'синицы',
  'w-bullfinch-count': 'снегиря',
  'w-tit-count5': 'синиц',
  'w-tit-dim': 'Синичка',
  'w-sparrow-dim': 'Воробушек',
  'w-bullfinch-dim': 'Снегирёк',
  'w-sits': 'Сидит',
  'w-pecks': 'Клюёт',
  'w-flies': 'Летит',
  'w-caws': 'Каркает',
  'w-crow-count5': 'ворон',
};

/* Разделы: порядок фиксирован. icon — ключ SVG в спрайте. */
const SECTIONS = [
  { id: 'names', title: 'Названия', icon: 'eye', pex: ['look', 'tap'], levels: ['same', 'shadow', 'migr', 'yellow'] },
  { id: 'voice', title: 'Голоса', icon: 'ear', pex: ['look', 'listen', 'tap'], levels: ['voices', 'caws-word', 'verbs'] },
  { id: 'words', title: 'Слова-признаки', icon: 'book', pex: ['look', 'tap', 'say'], levels: ['lask', 'colors', 'bigsmall'] },
  { id: 'food', title: 'Покорми птичку', icon: 'feed', pex: ['look', 'choose', 'feed'], levels: ['feed-seeds', 'feed-berries', 'feed-fat'] },
  { id: 'count', title: 'Посчитай', icon: 'count', pex: ['look', 'count', 'choose'], levels: ['count-2', 'count-3', 'count-4', 'count-5'] },
  { id: 'story', title: 'Расскажи', icon: 'story', pex: ['look', 'order', 'say'], levels: ['story-tit', 'story-match'] },
  { id: 'do', title: 'Сделай сам', icon: 'hand', pex: ['look', 'clap', 'tap'], levels: ['clap-2', 'clap-3', 'clap-5'] },
];

/*
  Уровни. Типы сцен:
    tapname   — витрина картинок, нажатие озвучивает название (все карточки дают звук);
    find      — найти по признаку среди картинок (ведущая подсказка опциональна);
    shadow    — найти тень среди силуэтов;
    voices    — выбрать птицу по звукоподражанию;
    words     — выбрать слово (что делает ворона?);
    lask      — выбрать уменьшительно-ласкательное название;
    feed      — покормить птицу (показана птица, принести еду);
    count     — посчитать птиц и выбрать числительное;
    story     — собрать фразу из 3 плиток в правильном порядке;
    match     — соединить птицу и еду линиями.
*/

const LEVELS = [
  /* ---------- 1. Названия ---------- */
  {
    id: 'same',
    section: 'names',
    type: 'find',
    q: 'q-same',
    say: 'Найди такую же птицу.',
    pex: ['look', 'find', 'tap'],
    lead: 'tit',
    title: 'Найди такую же птицу',
    options: ['tit', 'sparrow', 'magpie', 'dove'],
    answer: 'tit',
    pool: 'birds',
    grid: 4,
  },
  {
    id: 'shadow',
    section: 'names',
    type: 'shadow',
    q: 'q-shadow',
    say: 'Кто спрятался? Нажми на тень.',
    pex: ['look', 'find', 'tap'],
    title: 'Кто спрятался?',
    options: ['bullfinch', 'crow', 'tit', 'woodpecker'],
    answer: 'bullfinch',
    grid: 4,
  },
  {
    id: 'migr',
    section: 'names',
    type: 'find',
    q: 'q-migr',
    say: 'Какая птица не зимует у нас? Нажми на неё.',
    pex: ['think', 'find', 'tap'],
    title: 'Кто не зимует?',
    options: ['sparrow', 'crow', 'swallow', 'tit'],
    answer: 'swallow',
    grid: 4,
    wow: true,
  },
  {
    id: 'yellow',
    section: 'names',
    type: 'find',
    q: 'q-yellow',
    say: 'У кого жёлтая грудка? Нажми на птицу.',
    pex: ['look', 'find', 'tap'],
    title: 'У кого жёлтая грудка?',
    options: ['tit', 'bullfinch', 'magpie', 'dove'],
    answer: 'tit',
    grid: 4,
  },

  /* ---------- 2. Голоса ---------- */
  {
    id: 'voices',
    section: 'voice',
    type: 'voices',
    q: 'q-chirp',
    say: 'Кто чирикает? Нажми на птицу.',
    pex: ['listen', 'look', 'tap'],
    title: 'Кто чирикает?',
    sound: 'ono-sparrow',
    options: ['crow', 'sparrow', 'dove', 'magpie'],
    answer: 'sparrow',
    grid: 4,
  },
  {
    id: 'caws-word',
    section: 'voice',
    type: 'words',
    q: 'q-verb',
    say: 'Что делает ворона? Выбери слово.',
    pex: ['look', 'listen', 'choose'],
    title: 'Что делает ворона?',
    lead: 'crow',
    wordOptions: ['w-caws', 'w-sits', 'w-flies'],
    answer: 'w-caws',
  },
  {
    id: 'verbs',
    section: 'voice',
    type: 'find',
    q: 'q-yellow',
    say: 'Кто долбит дерево? Нажми на птицу.',
    pex: ['listen', 'find', 'tap'],
    title: 'Кто долбит дерево?',
    sound: 'ono-woodpecker',
    options: ['tit', 'woodpecker', 'goldfinch', 'sparrow'],
    answer: 'woodpecker',
    grid: 4,
  },

  /* ---------- 3. Слова-признаки ---------- */
  {
    id: 'lask',
    section: 'words',
    type: 'words',
    q: 'q-lask',
    say: 'Назови ласково. Выбери слово.',
    pex: ['look', 'choose', 'say'],
    title: 'Назови ласково',
    lead: 'tit',
    wordOptions: ['w-tit', 'w-tit-dim', 'w-magpie'],
    answer: 'w-tit-dim',
    dim: true,
  },
  {
    id: 'colors',
    section: 'words',
    type: 'find',
    q: 'q-red',
    say: 'У кого красная грудка? Нажми на птицу.',
    pex: ['look', 'find', 'tap'],
    title: 'У кого красная грудка?',
    options: ['bullfinch', 'dove', 'tit', 'crow'],
    answer: 'bullfinch',
    grid: 4,
  },
  {
    id: 'bigsmall',
    section: 'words',
    type: 'find',
    q: 'q-big',
    say: 'Кто больше всех? Нажми на большую птицу.',
    pex: ['look', 'think', 'tap'],
    title: 'Кто больше?',
    options: ['crow', 'sparrow', 'tit', 'goldfinch'],
    answer: 'crow',
    grid: 4,
    pairs: true,
  },

  /* ---------- 4. Покорми птичку ---------- */
  {
    id: 'feed-seeds',
    section: 'food',
    type: 'feed',
    q: 'q-feed-sun',
    say: 'Покорми синицу. Дай ей семечко.',
    pex: ['look', 'choose', 'feed'],
    title: 'Покорми синицу',
    bird: 'tit',
    options: ['seeds', 'berries', 'fat'],
    answer: 'seeds',
    grid: 3,
  },
  {
    id: 'feed-berries',
    section: 'food',
    type: 'feed',
    q: 'q-feed-berry',
    say: 'Покорми снегиря. Дай ему ягодку.',
    pex: ['look', 'choose', 'feed'],
    title: 'Покорми снегиря',
    bird: 'bullfinch',
    options: ['seeds', 'berries', 'fat'],
    answer: 'berries',
    grid: 3,
  },
  {
    id: 'feed-fat',
    section: 'food',
    type: 'feed',
    q: 'q-feed-fat',
    say: 'Кого угостим салом? Нажми на птицу.',
    pex: ['look', 'find', 'tap'],
    title: 'Кого угостим салом?',
    options: ['crow', 'tit', 'goldfinch'],
    answer: 'crow',
    grid: 3,
    foodFirst: false,
  },

  /* ---------- 5. Посчитай ---------- */
  {
    id: 'count-2',
    section: 'count',
    type: 'count',
    q: 'q-count',
    say: 'Посчитай птичек. Выбери слово.',
    pex: ['look', 'count', 'choose'],
    title: 'Сколько птичек?',
    bird: 'tit',
    count: 2,
    options: ['w-two', 'w-three', 'w-four'],
    answer: 'w-two',
    phrase: 'an-two-tits',
    phraseText: 'Две синицы.',
  },
  {
    id: 'count-3',
    section: 'count',
    type: 'count',
    q: 'q-count',
    say: 'Посчитай птичек. Выбери слово.',
    pex: ['look', 'count', 'choose'],
    title: 'Сколько птичек?',
    bird: 'bullfinch',
    count: 3,
    options: ['w-one', 'w-three', 'w-five'],
    answer: 'w-three',
    phrase: 'an-three-bullfinches',
    phraseText: 'Три снегиря.',
  },
  {
    id: 'count-4',
    section: 'count',
    type: 'count',
    q: 'q-count',
    say: 'Посчитай птичек. Выбери слово.',
    pex: ['look', 'count', 'choose'],
    title: 'Сколько птичек?',
    bird: 'tit',
    count: 4,
    options: ['w-two', 'w-four', 'w-five'],
    answer: 'w-four',
    phrase: 'an-four-tits',
    phraseText: 'Четыре синицы.',
  },
  {
    id: 'count-5',
    section: 'count',
    type: 'count',
    q: 'q-count',
    say: 'Посчитай птичек. Выбери слово.',
    pex: ['look', 'count', 'choose'],
    title: 'Сколько птичек?',
    bird: 'crow',
    count: 5,
    options: ['w-three', 'w-five', 'w-four'],
    answer: 'w-five',
    phrase: 'an-five-crows',
    phraseText: 'Пять ворон.',
  },

  /* ---------- 6. Расскажи ---------- */
  {
    id: 'story-tit',
    section: 'story',
    type: 'story',
    q: 'q-story',
    say: 'Что делает синица? Нажимай по порядку.',
    pex: ['look', 'order', 'say'],
    title: 'Собери предложение',
    chips: ['tit', 'w-sits', 'w-pecks'],
    answer: ['tit', 'w-sits', 'w-pecks'],
    phraseText: 'Синица сидит и клюёт.',
    phrase: 'q-story',
  },
  {
    id: 'story-match',
    section: 'story',
    type: 'match',
    q: 'q-match',
    ask: 'Соедини птичку и её еду.',
    say: 'Соедини птичку и еду.',
    pex: ['look', 'match', 'feed'],
    title: 'Соедини птичку и еду',
    pairs: [
      ['tit', 'seeds'],
      ['bullfinch', 'berries'],
      ['crow', 'fat'],
    ],
    leftKind: 'bird',
    rightKind: 'food',
  },

  /* ---------- 7. Сделай сам ---------- */
  {
    id: 'clap-2',
    section: 'do',
    type: 'clap',
    q: 'q-clap',
    say: 'Хлопни два раза. Нажми на кружочки.',
    pex: ['listen', 'clap', 'tap'],
    title: 'Хлопни два раза',
    dots: 2,
    bird: 'tit',
  },
  {
    id: 'clap-3',
    section: 'do',
    type: 'clap',
    q: 'q-clap',
    say: 'Хлопни три раза. Нажми на кружочки.',
    pex: ['listen', 'clap', 'tap'],
    title: 'Хлопни три раза',
    dots: 3,
    bird: 'sparrow',
  },
  {
    id: 'clap-5',
    section: 'do',
    type: 'clap',
    q: 'q-clap',
    say: 'Хлопни пять раз. Нажми на кружочки.',
    pex: ['listen', 'clap', 'tap'],
    title: 'Хлопни пять раз',
    dots: 5,
    bird: 'crow',
  },
];

const PEX_LABELS = {
  look: 'Смотри',
  listen: 'Слушай',
  find: 'Найди',
  tap: 'Нажми',
  choose: 'Выбери',
  count: 'Посчитай',
  feed: 'Покорми',
  match: 'Соедини',
  order: 'По порядку',
  say: 'Скажи',
  think: 'Подумай',
  clap: 'Хлопни',
};

const PRAISE = ['Молодец!', 'Умница!', 'Отлично!', 'Здорово!', 'Правильно!'];
const PRAISE_AUDIO = ['praise', 'praise2', 'praise3', 'praise4', 'praise5'];
const SOFT = 'Ничего страшного. Посмотри ещё раз.';
const HINT = 'Вот подсказка. Смотри внимательно.';

function levelsOf(sectionId) {
  return LEVELS.filter((l) => l.section === sectionId);
}

function levelByIndex(i) {
  return LEVELS[i] || null;
}

function sectionById(id) {
  return SECTIONS.find((s) => s.id === id) || null;
}

function imageNameFor(kind, id) {
  if (kind === 'food') return FOODS[id].img;
  return BIRDS[id].img;
}

function titleOf(kind, id) {
  if (kind === 'food') return FOODS[id].name;
  return BIRDS[id].name;
}

function labelOfWord(wordId) {
  return WORDS[wordId] || wordId;
}

window.__CONTENT__ = Object.assign(window.__CONTENT__ || {}, window.__ART__ || {}, {
  BIRDS, FOODS, WORDS, SECTIONS, LEVELS, SHOWCASE_IDS, PEX_LABELS, levelsOf,
});
