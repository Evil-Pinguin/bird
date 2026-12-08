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
  { id: 'names', title: 'Названия', icon: 'eye', pex: ['look', 'tap'], levels: ['same', 'shadow', 'yellow'] },
  { id: 'voice', title: 'Голоса', icon: 'ear', pex: ['look', 'listen', 'tap'], levels: ['verbs', 'caws-word'] },
  { id: 'words', title: 'Слова-признаки', icon: 'book', pex: ['look', 'tap', 'say'], levels: ['colors', 'bigsmall'] },
  { id: 'food', title: 'Покорми птичку', icon: 'feed', pex: ['look', 'choose', 'feed'], levels: ['feed-seeds', 'feed-berries'] },
  { id: 'count', title: 'Посчитай и хлопни', icon: 'count', pex: ['look', 'count', 'tap'], levels: ['count-2', 'count-3', 'count-4', 'count-5'] },
  { id: 'body', title: 'Части птицы', icon: 'parts', pex: ['look', 'find', 'tap'], levels: ['body-beak', 'body-tail', 'body-wing'] },
  { id: 'row', title: 'Продолжи ряд', icon: 'pattern', pex: ['look', 'think', 'tap'], levels: ['row-basic', 'row-trio'] },
  { id: 'vanish', title: 'Кто исчез?', icon: 'vanish', pex: ['look', 'think', 'find'], levels: ['vanish-1', 'vanish-2'] },
  { id: 'catch', title: 'Поймай птичку', icon: 'catch', pex: ['look', 'tap'], levels: ['catch-1', 'catch-2'] },
  { id: 'homes', title: 'Два домика', icon: 'houses', pex: ['look', 'think', 'tap'], levels: ['homes-big', 'homes-small'] },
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
    type: 'reveal',
    q: 'q-shadow',
    say: 'Кто спрятался? Нажми на всех птичек и открой их.',
    pex: ['look', 'tap', 'say'],
    title: 'Кто спрятался? Открой всех',
    options: ['bullfinch', 'crow', 'tit', 'woodpecker'],
    grid: 4,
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
    id: 'verbs',
    section: 'voice',
    type: 'find',
    q: 'q-peck',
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
    small: true,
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
  /* ---------- 5. Посчитай ---------- */
  {
    id: 'count-2',
    section: 'count',
    type: 'clapcount',
    q: 'q-clapcount',
    say: 'Посчитай птичек и хлопни столько же раз. Нажимай на кружочки.',
    pex: ['look', 'count', 'tap'],
    title: 'Хлопни, сколько птичек',
    bird: 'tit',
    count: 2,
  },
  {
    id: 'count-3',
    section: 'count',
    type: 'clapcount',
    q: 'q-clapcount',
    say: 'Посчитай птичек и хлопни столько же раз. Нажимай на кружочки.',
    pex: ['look', 'count', 'tap'],
    title: 'Хлопни, сколько птичек',
    bird: 'bullfinch',
    count: 3,
  },
  {
    id: 'count-4',
    section: 'count',
    type: 'clapcount',
    q: 'q-clapcount',
    say: 'Посчитай птичек и хлопни столько же раз. Нажимай на кружочки.',
    pex: ['look', 'count', 'tap'],
    title: 'Хлопни, сколько птичек',
    bird: 'tit',
    count: 4,
  },
  {
    id: 'count-5',
    section: 'count',
    type: 'clapcount',
    q: 'q-clapcount',
    say: 'Посчитай птичек и хлопни столько же раз. Нажимай на кружочки.',
    pex: ['look', 'count', 'tap'],
    title: 'Хлопни, сколько птичек',
    bird: 'crow',
    count: 5,
  },

  /* ---------- 6. Части птицы ---------- */
  {
    id: 'body-beak',
    section: 'body',
    type: 'parts',
    q: 'q-beak',
    say: 'Где клюв? Нажми на клюв.',
    pex: ['look', 'find', 'tap'],
    title: 'Где клюв?',
    bird: 'tit',
    part: 'beak',
  },
  {
    id: 'body-tail',
    section: 'body',
    type: 'parts',
    q: 'q-tail',
    say: 'Где хвост? Нажми на хвост.',
    pex: ['look', 'find', 'tap'],
    title: 'Где хвост?',
    bird: 'bullfinch',
    part: 'tail',
  },
  {
    id: 'body-wing',
    section: 'body',
    type: 'parts',
    q: 'q-wing',
    say: 'Где крыло? Нажми на крыло.',
    pex: ['look', 'find', 'tap'],
    title: 'Где крыло?',
    bird: 'crow',
    part: 'wing',
  },

  /* ---------- 7. Продолжи ряд ---------- */
  {
    id: 'row-basic',
    section: 'row',
    type: 'pattern',
    q: 'q-row',
    say: 'Продолжи ряд. Какая птица следующая?',
    pex: ['look', 'think', 'tap'],
    title: 'Продолжи ряд',
    sequence: ['bullfinch', 'tit', 'bullfinch', 'tit', 'bullfinch'],
    options: ['bullfinch', 'tit', 'crow'],
    answer: 'tit',
  },
  {
    id: 'row-trio',
    section: 'row',
    type: 'pattern',
    q: 'q-row-trio',
    say: 'Продолжи ряд. Какая птица следующая?',
    pex: ['look', 'think', 'tap'],
    title: 'Продолжи ряд',
    sequence: ['crow', 'dove', 'tit', 'crow', 'dove'],
    options: ['crow', 'dove', 'tit'],
    answer: 'tit',
  },

  /* ---------- 8. Кто исчез ---------- */
  {
    id: 'vanish-1',
    section: 'vanish',
    type: 'vanish',
    q: 'q-vanish',
    say: 'Посмотри на птичек. Потом одна исчезнет. Кто исчез?',
    pex: ['look', 'think', 'find'],
    title: 'Кто исчез?',
    birds: ['tit', 'bullfinch', 'crow'],
    hide: 'bullfinch',
    answer: 'bullfinch',
  },
  {
    id: 'vanish-2',
    section: 'vanish',
    type: 'vanish',
    q: 'q-vanish',
    say: 'Посмотри на птичек. Потом одна исчезнет. Кто исчез?',
    pex: ['look', 'think', 'find'],
    title: 'Кто исчез?',
    birds: ['sparrow', 'dove', 'tit'],
    hide: 'dove',
    answer: 'dove',
  },

  /* ---------- 9. Поймай птичку: снежинки мешают ---------- */
  {
    id: 'catch-1',
    section: 'catch',
    type: 'catch',
    q: 'q-catch',
    say: 'Ловить нужно только птичек. Снежинки не трогай.',
    pex: ['look', 'tap'],
    title: 'Поймай птичку',
    birds: ['tit', 'bullfinch', 'crow', 'sparrow'],
    snow: 4,
    time: 45,
  },
  {
    id: 'catch-2',
    section: 'catch',
    type: 'catch',
    q: 'q-catch',
    say: 'Ловить нужно только птичек. Снежинки не трогай.',
    pex: ['look', 'tap'],
    title: 'Поймай птичку',
    birds: ['dove', 'magpie', 'goldfinch', 'tit', 'sparrow'],
    snow: 6,
    time: 45,
  },

  /* ---------- 10. Два домика: большие и маленькие ---------- */
  {
    id: 'homes-big',
    section: 'homes',
    type: 'homes',
    q: 'q-homes-big',
    say: 'Разложи птичек по домикам. В большой домик — больших птиц.',
    pex: ['look', 'think', 'tap'],
    title: 'Большие и маленькие',
    big: ['crow', 'magpie', 'dove'],
    small: ['sparrow', 'tit', 'goldfinch'],
    lead: 'big',
  },
  {
    id: 'homes-small',
    section: 'homes',
    type: 'homes',
    q: 'q-homes-small',
    say: 'Разложи птичек по домикам. В маленький домик — маленьких птиц.',
    pex: ['look', 'think', 'tap'],
    title: 'Большие и маленькие',
    big: ['crow', 'dove', 'woodpecker'],
    small: ['tit', 'sparrow', 'nuthatch'],
    lead: 'small',
  },

  /* ---------- 11. В самом конце: что делает ворона ---------- */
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

];

/**
 * Где на картинке клюв, хвост и крыло (в процентах от размера картинки 1408×768).
 * Первая точка в списке — правильная, две другие ставятся для выбора.
 */
const PART_POINTS = {
  tit: {
    beak: [[78, 24], [20, 72], [46, 55]],
    tail: [[24, 72], [78, 24], [58, 40]],
  },
  bullfinch: {
    tail: [[26, 74], [70, 20], [44, 42]],
  },
  crow: {
    wing: [[52, 40], [17, 13], [87, 80]],
  },
};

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

/* Как действие звучит целиком (для озвучки при нажатии на пиктограмму). */
const PEX_SAY = {
  look: 'Смотри внимательно.',
  find: 'Найди нужную картинку.',
  tap: 'Нажми на картинку.',
  listen: 'Слушай голос.',
  think: 'Подумай и выбери.',
  choose: 'Выбери правильный ответ.',
  count: 'Посчитай птичек.',
  feed: 'Покорми птичку.',
  say: 'Скажи вслух.',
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
  BIRDS, FOODS, WORDS, SECTIONS, LEVELS, SHOWCASE_IDS, PEX_LABELS, PEX_SAY, PART_POINTS, levelsOf,
});
