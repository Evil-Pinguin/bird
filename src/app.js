/* ============================================================
   Зимующие птицы — движок игры (структура не зависит от темы)
   Один файл: открывается двойным щелчком, без интернета.
   ============================================================ */
(() => {
  'use strict';

  /* ---------- Данные, которые подставляет сборка ---------- */
  const ASSETS = window.__ASSETS__ || { audio: {}, images: {}, shadows: {} };
  const BUILD = window.__BUILD__ || { version: 'dev', label: 'v0 · —' };
  const C = window.__CONTENT__;
  const PHRASE = window.__PHRASES__ || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Состояние ---------- */
  const LS_KEY = 'wintering-birds:settings:v1';
  const defaultSettings = { rate: 0.82, labels: true, pexSample: true, hover: false, sfx: true, adult: false };

  const state = {
    settings: { ...defaultSettings },
    queue: [],
    pos: 0,
    lv: null,
    attempts: 0,
    solved: false,
    praiseIdx: 0,
    screen: 'start',
    isPlaying: false,
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) Object.assign(state.settings, JSON.parse(raw));
    } catch (e) { /* ок */ }
    if (![0.72, 0.82, 1].includes(Number(state.settings.rate))) state.settings.rate = 0.82;
  }

  function saveSettings() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state.settings)); } catch (e) { /* ок */ }
  }

  /* ---------- Голос ---------- */
  const voice = {
    els: new Map(),
    current: null,
    queue: Promise.resolve(),
  };

  function audioSrc(key) {
    return (ASSETS.audio && ASSETS.audio[key]) || '';
  }

  function hasAudio(key) {
    return !!audioSrc(key);
  }

  function audioEl(key) {
    if (!hasAudio(key)) return null;
    if (!voice.els.has(key)) {
      const el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
      el.src = audioSrc(key);
      el.load();
      voice.els.set(key, el);
    }
    return voice.els.get(key);
  }

  /**
   * Тёплая загрузка озвучки: тянем data:URL как blob и подкладываем его
   * элементам. Без этого короткие клипы не успевают декодироваться
   * к первому нажатию (и падают в запасной системный голос).
   */
  function warmAudio() {
    const keys = Object.keys(ASSETS.audio || {});
    keys.forEach((key, i) => {
      const src = audioSrc(key);
      if (!src) return;
      setTimeout(() => {
        fetch(src, { cache: 'force-cache' })
          .then((r) => (r.ok ? r.blob() : null))
          .then((blob) => {
            if (!blob) return;
            const el = audioEl(key);
            if (!el) return;
            const objUrl = URL.createObjectURL(blob);
            el.src = objUrl;
            el.load();
          })
          .catch(() => { /* остаётся исходный data:URL */ });
      }, 30 * i);
    });
  }

  function stopVoice() {
    for (const el of voice.els.values()) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch (e) { /* ок */ }
    }
    voice.current = null;
    if ('speechSynthesis' in window) {
      try { speechSynthesis.cancel(); } catch (e) { /* ок */ }
    }
    markPlaying(false);
  }

  function voiceSpeed(rateOverride) {
    return rateOverride || state.settings.rate;
  }

  /** Произнести фразу по ключу. Новая фраза мгновенно прерывает предыдущую. */
  function say(key, opts = {}) {
    const text = opts.text || '';
    state.sayToken = (state.sayToken || 0) + 1;
    if (opts.card && opts.card.closest && !opts.card.closest('.screen.is-active')) return Promise.resolve(false);
    stopVoice();
    const el = audioEl(key);
    if (!el) {
      speakBrowser(PHRASE[key] || text);
      return Promise.resolve(false);
    }
    el.preservesPitch = true;
    el.mozPreservesPitch = true;
    el.webkitPreservesPitch = true;
    el.playbackRate = voiceSpeed(opts.rate);
    try { el.currentTime = 0; } catch (e) { /* ок */ }
    voice.current = el;
    markPlaying(true);
    el.onended = () => markPlaying(false);
    const started = el.play();
    if (started && started.catch) {
      started.catch(() => {
        markPlaying(false);
        // файл не заиграл (например, ещё не декодирован) — повторяем один раз
        setTimeout(() => {
          if (voice.current !== el) return;
          try {
            el.currentTime = 0;
            const retry = el.play();
            if (retry && retry.catch) retry.catch(() => speakBrowser(PHRASE[key] || text));
          } catch (e) {
            speakBrowser(PHRASE[key] || text);
          }
        }, 120);
      });
    }
    return Promise.resolve(true);
  }

  const tts = {
    voices: [],
    ready: false,
    pick() {
      if (!('speechSynthesis' in window)) return null;
      const list = speechSynthesis.getVoices() || [];
      this.voices = list;
      return (
        list.find((v) => /^ru[-_]RU/i.test(v.lang) && /female|svetlana|milena|alena|irina/i.test(v.name)) ||
        list.find((v) => /^ru[-_]RU/i.test(v.lang)) ||
        list.find((v) => /^ru/i.test(v.lang)) ||
        null
      );
    },
    init() {
      if (!('speechSynthesis' in window)) return;
      this.pick();
      speechSynthesis.onvoiceschanged = () => { this.ready = true; this.pick(); };
      this.ready = true;
    },
  };

  function speakBrowser(text) {
    if (!text) return;
    if (!('speechSynthesis' in window)) {
      state.isPlaying = false;
      document.documentElement.dataset.spoken = '1';
      return;
    }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const chosen = tts.pick();
      u.lang = 'ru-RU';
      if (chosen) u.voice = chosen;
      u.rate = Math.min(1.05, Math.max(0.6, Number(state.settings.rate)));
      u.pitch = 1;
      u.volume = 1;
      u.onstart = () => markPlaying(true);
      u.onend = () => markPlaying(false);
      u.onerror = () => markPlaying(false);
      // события start/end нужны и для роботов-тестов
      document.documentElement.dataset.spoken = '1';
      speechSynthesis.speak(u);
      markPlaying(true);
    } catch (e) { /* ок */ }
  }

  function markPlaying(on) {
    state.isPlaying = !!on;
    const b = $('#btn-play');
    if (b) b.classList.toggle('is-playing', !!on);
  }

  /* ---------- Звуковые эффекты (мягкие, WebAudio) ---------- */
  const sfx = {
    ctx: null,
    get() {
      if (!window.AudioContext && !window.webkitAudioContext) return null;
      if (!this.ctx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, delay = 0, gain = 0.05, type = 'sine') {
      if (!state.settings.sfx) return;
      const ctx = this.get();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    },
    good() {
      this.tone(523.25, 0.18, 0, 0.05);
      this.tone(783.99, 0.26, 0.1, 0.045);
    },
    soft() {
      this.tone(392, 0.16, 0, 0.03, 'triangle');
      this.tone(330, 0.2, 0.09, 0.025, 'triangle');
    },
    tap() {
      this.tone(880, 0.05, 0, 0.015);
    },
  };

  /* ---------- Картинки ---------- */
  /** Птица с прозрачным фоном (если вырезка есть, иначе обычный рисунок). */
  function imgForCut(name) {
    const cut = ASSETS.images && ASSETS.images[`${name}-cut`];
    if (cut) return `<img class="cutimg" src="${cut}" alt="" draggable="false" decoding="async">`;
    return imgFor(name);
  }

  function imgFor(name) {
    const src = (ASSETS.images && ASSETS.images[name]) || '';
    if (src) return `<img src="${src}" alt="" draggable="false" decoding="async">`;
    // если рисунка ещё нет — рисуем спокойный силуэт-«ожидание», а не штриховку
    const fallback = (C.FALLBACK_ART && C.FALLBACK_ART[name]) || '';
    if (fallback) return fallback;
    const id = String(name || '').replace(/^bird-/, '');
    const shadow = (ASSETS.shadows && (ASSETS.shadows[`bird-${id}.webp`] || ASSETS.shadows[`bird-${id}`])) || '';
    if (shadow) return `<img class="shadowimg is-soft" src="${shadow}" alt="" draggable="false">`;
    return '<span class="imgfallback imgfallback--soft" aria-hidden="true"></span>';
  }

  function shadowFor(birdId) {
    const src = (ASSETS.shadows && ASSETS.shadows[`bird-${birdId}.webp`]) || (ASSETS.shadows && ASSETS.shadows[`bird-${birdId}`]) || '';
    if (src) return `<img src="${src}" alt="" draggable="false" class="shadowimg">`;
    // запасной вариант: та же картинка, силуэт делаем CSS-фильтром
    const img = (ASSETS.images && ASSETS.images[`bird-${birdId}`]) || '';
    if (img) return `<img src="${img}" alt="" draggable="false" class="shadowimg">`;
    return '<span class="imgfallback" aria-hidden="true"></span>';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function label(text) {
    return `<span class="lbl">${esc(text)}</span>`;
  }

  /* ---------- Данные темы ---------- */
  const birds = C.BIRDS;
  const foods = C.FOODS;
  const words = C.WORDS;
  const sections = C.SECTIONS;
  const levels = C.LEVELS;

  const birdName = (id) => (birds[id] ? birds[id].name : id);
  const foodName = (id) => (foods[id] ? foods[id].name : id);
  const wordName = (id) => words[id] || id;

  /* ---------- Экраны ---------- */
  function show(name) {
    state.screen = name;
    $$('.screen').forEach((el) => el.classList.toggle('is-active', el.dataset.screen === name));
  }

  function goStart(speakHello) {
    stopVoice();
    state.queue = [];
    state.pos = 0;
    show('start');
    renderBuild();
    if (speakHello) say('hello', { text: 'Зимующие птицы. Нажми на птичку, и я назову её.' });
  }

  /* ---------- Старт ---------- */
  function buildStart() {
    $('#logo').innerHTML = C.UI.logo;
    $('#start-settings').innerHTML = C.UI.gear;

    renderShowcase($('#showcase'), true);

    const nav = $('#sections');
    nav.innerHTML = sections.map((sec) => {
      const n = levels.filter((l) => l.section === sec.id).length;
      return `<button type="button" class="card section" data-section="${sec.id}" aria-label="${esc(sec.title)}, ${n} ${plural(n, 'уровень', 'уровня', 'уровней')}">
        <span class="section__icon">${C.UI[sec.icon] || C.UI.eye}</span>
        <span class="section__text">
          <span class="section__name">${esc(sec.title)}</span>
          <span class="section__meta">${n} ${plural(n, 'уровень', 'уровня', 'уровней')}</span>
        </span>
        <span class="section__arrow">${C.UI.arrow}</span>
      </button>`;
    }).join('');

    $('#start-all').innerHTML = `${C.UI.play}<span>ВСЕ ${levels.length} ${plural(levels.length, 'УРОВЕНЬ', 'УРОВНЯ', 'УРОВНЕЙ').toUpperCase()} ПО ПОРЯДКУ ▶</span>`;

    renderBuild();
  }

  function plural(n, one, few, many) {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  function renderBuild() {
    const host = $('#build');
    if (!host) return;
    host.textContent = BUILD.label;
    host.dataset.build = BUILD.version;
  }

  function showCaseCard(id) {
    return `<button type="button" class="card piccard showcase-card" data-bird="${id}" aria-label="${esc(birdName(id))}">
      <span class="pic">${imgFor(`bird-${id}`)}</span>
      ${label(birdName(id))}
    </button>`;
  }

  function renderShowcase(host, bind) {
    host.innerHTML = C.SHOWCASE_IDS.map(showCaseCard).join('');
    if (bind && !host.dataset.bound) {
      host.dataset.bound = '1';
      host.addEventListener('click', (e) => {
        const card = e.target.closest('[data-bird]');
        if (!card) return;
        sfx.tap();
        poke(card);
        say(`bird-${card.dataset.bird}`, { text: birdName(card.dataset.bird) });
      });
      host.addEventListener('pointerover', (e) => {
        if (!state.settings.hover) return;
        const card = e.target.closest('[data-bird]');
        if (!card || card.contains(e.relatedTarget)) return;
        hoverTimer(card, `bird-${card.dataset.bird}`, birdName(card.dataset.bird));
      });
    }
  }

  let hoverT = null;
  function hoverTimer(card, key, text) {
    clearTimeout(hoverT);
    hoverT = setTimeout(() => {
      if (document.body.contains(card)) say(key, { text });
    }, 700);
  }

  function poke(el) {
    el.classList.remove('poke');
    void el.offsetWidth;
    el.classList.add('poke');
  }

  /* ---------- Вопросы ---------- */
  const QUESTIONS = {
    'q-same': 'Найди такую же птицу.',
    'q-shadow': 'Кто спрятался? Нажми на всех птичек и открой их.',
    'q-yellow': 'У кого жёлтая грудка? Нажми на птицу.',
    'q-red': 'У кого красная грудка? Нажми на птицу.',
    'q-big': 'Кто больше всех? Нажми на большую птицу.',
    'q-peck': 'Кто долбит дерево? Нажми на птицу.',
    'q-verb': 'Что делает ворона? Выбери слово.',
    'q-beak': 'Где клюв? Нажми на клюв.',
    'q-tail': 'Где хвост? Нажми на хвост.',
    'q-wing': 'Где крыло? Нажми на крыло.',
    'q-row': 'Продолжи ряд. Какая птица следующая?',
    'q-row-trio': 'Продолжи ряд из трёх птиц. Какая птица следующая?',
    'q-vanish': 'Посмотри на птичек. Потом одна исчезнет. Кто исчез?',
    'q-catch': 'Ловить нужно только птичек. Снежинки не трогай.',
    'q-homes-big': 'Разложи птичек по домикам. В большой домик — больших птиц.',
    'q-homes-small': 'Разложи птичек по домикам. В маленький домик — маленьких птиц.',
    'q-feed-sun': 'Покорми синицу. Дай ей семечко.',
    'q-feed-berry': 'Покорми снегиря. Дай ему ягодку.',
    'q-count': 'Посчитай птичек и хлопни столько же раз.',
    'q-clapcount': 'Посчитай птичек и хлопни столько же раз. Нажимай на кружочки.',
  };

  function questionText(lv) {
    if (lv.ask) return lv.ask;
    return QUESTIONS[lv.q] || 'Выбери картинку.';
  }

  // ключ озвучки вопроса: файл, если он встроен, иначе системный голос
  function questionKey(lv) {
    return lv.q;
  }

  /* ---------- ПЕКС ---------- */
  let pexTimers = [];
  function renderPex(keys) {
    pexTimers.forEach(clearTimeout);
    pexTimers = [];
    const host = $('#pex');
    host.innerHTML = keys.map((k) => `
      <button type="button" class="pex__step" data-pex="${k}" aria-label="${esc(C.PEX_LABELS[k] || k)}">
        <span class="pex__art">${C.PEX[k] || ''}</span>
        <span class="pex__cap">${esc(C.PEX_LABELS[k] || k)}</span>
      </button>`).join('');
    host.dataset.steps = keys.join(',');
    const steps = $$('.pex__step', host);
    if (!state.settings.pexSample) {
      steps.forEach((el) => el.classList.add('is-current'));
    } else {
      steps.forEach((el, i) => {
        pexTimers.push(setTimeout(() => el.classList.add('is-current'), 90 + i * 170));
      });
    }
    // Первая карточка сразу подсвечена: видно, что по ней можно нажать.
    if (steps[0]) steps[0].classList.add('is-first');
  }

  /** Подсветить шаг ПЕКС, когда ребёнок уже что-то сделал. */
  function staticPex(index) {
    const steps = $$('.pex__step', $('#pex'));
    steps.forEach((el, i) => el.classList.toggle('is-current', i === index));
  }

  /** Нажатие на пиктограмму: подсветка и спокойная озвучка действия. */
  function bindPex() {
    $('#pex').addEventListener('click', (e) => {
      const step = e.target.closest('.pex__step');
      if (!step) return;
      sfx.tap();
      $$('.pex__step', $('#pex')).forEach((el) => el.classList.remove('is-tapped'));
      step.classList.add('is-tapped', 'is-current');
      setTimeout(() => step.classList.remove('is-tapped'), 420);
      const word = C.PEX_LABELS[step.dataset.pex] || '';
      say(`pex-${step.dataset.pex}`, { text: C.PEX_SAY[step.dataset.pex] || word });
    });
  }

  /* ---------- Очередь уровней ---------- */
  function startQueue(indices) {
    state.queue = indices.slice();
    state.pos = 0;
    openLevel(state.queue[0]);
  }

  function sectionLevels(sectionId) {
    return levels.map((l, i) => ({ l, i })).filter((x) => x.l.section === sectionId).map((x) => x.i);
  }

  function openLevel(levelIndex) {
    const lv = levels[levelIndex];
    if (!state.queue.length) state.queue = [levelIndex];
    // останавливаем движущиеся задания прошлого уровня
    if (typeof window.__STOP_SCENE__ === 'function') {
      window.__STOP_SCENE__();
      window.__STOP_SCENE__ = null;
    }
    state.lv = lv;
    state.attempts = 0;
    state.solved = false;
    state.skipping = false;
    stopVoice();
    show('level');

    $('#progress-text').textContent = `${state.pos + 1} / ${state.queue.length}`;
    $('#progress-bar').style.width = `${(state.pos / state.queue.length) * 100}%`;
    $('#question').textContent = questionText(lv);
    renderPex(lv.pex || ['look']);

    const next = $('#btn-next');
    next.hidden = true;
    next.innerHTML = state.pos + 1 >= state.queue.length
      ? `${C.UI.star}<span>ЗАВЕРШИТЬ</span>`
      : `<span>ДАЛЬШЕ</span>${C.UI.next}`;

    setStatus(statusFor(lv), '');
    // Сцену заменяем целиком: иначе обработчики прошлых уровней остаются
    // на старом узле и клики засчитываются дважды.
    const oldScene = $('#scene');
    const scene = oldScene.cloneNode(false);
    oldScene.replaceWith(scene);
    scene.className = 'scene';
    scene.dataset.type = lv.type;
    scene.dataset.level = lv.id;

    RENDERERS[lv.type](scene, lv);
    // Вопрос не читается сам: только по кнопке ▶
  }

  function statusFor(lv) {
    if (lv.type === 'catch') return 'Нажимай только на птичек. Снежинки не трогай.';
    if (lv.type === 'homes') return 'Нажми на птичку, потом на её домик.';
    if (lv.type === 'parts') return 'Найди часть птицы и нажми на неё.';
    if (lv.type === 'pattern') return 'Посмотри на ряд и выбери, кто будет следующим.';
    if (lv.type === 'vanish') return 'Посмотри на птичек и запомни их.';
    if (lv.type === 'reveal') return 'Нажимай на птичек и открывай их.';
    if (lv.type === 'find') return 'Посмотри на картинки и нажми на нужную.';
    if (lv.type === 'words') return 'Выбери слово.';
    if (lv.type === 'feed') return 'Выбери еду.';
    if (lv.type === 'clapcount') return 'Посчитай птичек и нажми на ладошки столько же раз.';
    return 'Выбери картинку.';
  }

  function setStatus(text, kind) {
    const el = $('#status');
    el.textContent = text;
    el.className = 'status' + (kind ? ` is-${kind}` : '');
    el.dataset.kind = kind || '';
  }

  function advance() {
    if (state.pos + 1 >= state.queue.length) {
      finish();
      return;
    }
    state.pos += 1;
    openLevel(state.queue[state.pos]);
  }

  function finish() {
    stopVoice();
    show('final');
    const stars = $('#final-stars');
    stars.innerHTML = C.UI.star + C.UI.star + C.UI.star;
    $('#final-title').textContent = 'Молодец!';
    $('#final-note').textContent = `Пройдено ${state.queue.length} ${plural(state.queue.length, 'уровень', 'уровня', 'уровней')}. Нажми на птичку — она назовётся.`;
    renderShowcase($('#final-parade'), true);
    $('#final-again').innerHTML = `${C.UI.play}<span>Ещё раз</span>`;
    $('#final-sections').innerHTML = `<span>Выбрать раздел</span>${C.UI.next}`;
  }

  /* ---------- Сцены ---------- */
  const RENDERERS = {};

  function birdCard(id, opts = {}) {
    const b = birds[id];
    // На тенях подпись спрятана, пока птицу не отгадали: иначе ответ виден сразу.
    const lbl = opts.hideLabel
      ? `<span class="lbl lbl--secret">${esc(b.name)}</span>`
      : label(b.name);
    return `<button type="button" class="card piccard ${opts.cls || ''}" data-bird="${id}" data-answer="${opts.correct ? '1' : '0'}" aria-label="${esc(b.name)}">
      <span class="pic">${opts.shadow ? shadowFor(id) : imgFor(b.img)}</span>
      ${lbl}
    </button>`;
  }

  function foodCard(id, opts = {}) {
    return `<button type="button" class="card piccard foodcard ${opts.cls || ''}" data-food="${id}" data-answer="${opts.correct ? '1' : '0'}" aria-label="${esc(foodName(id))}">
      <span class="pic">${imgFor(foods[id].img)}</span>
      ${label(foodName(id))}
    </button>`;
  }

  /* Общая подписка на карточки: любая карточка озвучивает своё название. */
  function bindCards(root, lv, onPick) {
    root.addEventListener('click', (e) => {
      const sample = e.target.closest('[data-sample]');
      if (sample) {
        if (sample.dataset.sample === 'fat') say('food-fat', { text: 'Сало' });
        else say(`bird-${sample.dataset.sample}`, { text: birdName(sample.dataset.sample) });
        sfx.tap();
        return;
      }
      const card = e.target.closest('[data-bird],[data-food]');
      if (!card) return;
      if (state.solved) {
        if (card.dataset.bird) say(`bird-${card.dataset.bird}`, { text: birdName(card.dataset.bird) });
        else say(`food-${card.dataset.food}`, { text: foodName(card.dataset.food) });
        sfx.tap();
        return;
      }
      if (card.dataset.bird) {
        // Название всегда главное: птица называет себя даже на уровне-тени.
        say(`bird-${card.dataset.bird}`, { text: birdName(card.dataset.bird) });
      } else if (card.dataset.food) {
        say(`food-${card.dataset.food}`, { text: foodName(card.dataset.food) });
      }
      sfx.tap();
      onPick(card);
    });
  }

  function success(card, lv) {
    if (state.solved) return;
    state.solved = true;
    if (card.classList.contains('card')) card.classList.add('is-checked', 'is-done');
    $$('.card[data-answer]', $('#scene')).forEach((el) => {
      if (el !== card) el.classList.add('is-done');
    });
    sfx.good();
    const phrase = ['Молодец!', 'Умница!', 'Правильно!', 'Здорово!', 'Отлично!'][state.praiseIdx % 5];
    state.praiseIdx += 1;
    setStatus(phrase, 'good');
    say('praise', { text: 'Молодец!' });
    const next = $('#btn-next');
    setTimeout(() => {
      next.hidden = false;
      next.focus({ preventScroll: true });
      $('#progress-bar').style.width = `${((state.pos + 1) / state.queue.length) * 100}%`;
    }, 220);
  }

  function gentleMiss(card, lv) {
    state.attempts += 1;
    sfx.soft();
    card.classList.add('soft-wrong');
    setTimeout(() => card.classList.remove('soft-wrong'), 900);
    setStatus('Ничего страшного. Попробуй ещё раз.', 'soft');
    // не перебиваем название птицы: спокойная подсказка — после него
    const token = state.sayToken;
    setTimeout(() => {
      if (state.sayToken !== token || state.solved) return;
      say('oops', { text: 'Ничего страшного. Посмотри ещё раз.' });
    }, 1000);
    if (state.attempts === 1) {
      setTimeout(() => pulseHint(lv), 700);
    } else if (state.attempts >= 2) {
      pulseHint(lv);
      $('#btn-next').hidden = false;
    }
    setTimeout(() => {
      if (state.attempts === 1) card.classList.remove('hint-pulse');
    }, 2400);
  }

  function pulseHint(lv) {
    const answer = $('#scene [data-answer]');
    if (!answer) return;
    answer.classList.add('hint-pulse');
    setTimeout(() => answer.classList.remove('hint-pulse'), 2400);
  }

  /**
   * «Пропустить» сразу уводит к следующему заданию (в конце — к финалу).
   * Раньше оно только показывало «ДАЛЬШЕ», и это путало.
   */
  function skipLevel() {
    if (state.skipping) return;
    state.skipping = true;
    sfx.soft();
    stopVoice();
    const btn = $('#btn-next');
    btn.hidden = true;
    setTimeout(() => {
      state.skipping = false;
      if (state.pos + 1 >= state.queue.length) {
        finish();
      } else {
        state.pos += 1;
        openLevel(state.queue[state.pos]);
      }
    }, 180);
  }

  /* ---------- reveal: нажми на всех и открой ---------- */
  function renderReveal(root, lv) {
    const cards = lv.options.map((id) => birdCard(id, {
      shadow: true, hideLabel: true, cls: 'revealcard',
    })).join('');
    root.innerHTML = `<div class="scenein">
      <div class="grid-pics cols-2 revealgrid">${cards}</div>
    </div>`;
    const total = lv.options.length;
    let opened = 0;
    $$('.revealcard', root).forEach((c) => { c.dataset.shadow = '1'; });

    root.addEventListener('click', (e) => {
      const card = e.target.closest('.revealcard');
      if (!card) return;
      const id = card.dataset.bird;
      sfx.tap();
      staticPex(2);

      // уже открыта — просто называем ещё раз
      if (card.classList.contains('is-revealed')) {
        say(`bird-${id}`, { text: birdName(id) });
        return;
      }
      card.classList.add('is-revealed', 'is-checked');
      card.innerHTML = `<span class="pic">${imgFor(birds[id].img)}</span>${label(birdName(id))}`;
      const found = $$('.revealcard.is-revealed', root).length;
      opened += 1;
      say(`bird-${id}`, { text: birdName(id) });
      if (found === total) {
        setStatus('Молодец! Все птички нашлись.', 'good');
        const last = $$('.revealcard', root)[total - 1];
        if (last) success(last, lv);
      } else {
        setStatus(`Открыто ${found} из ${total}. Нажми на остальных.`, 'good');
      }
    });
  }
  RENDERERS['reveal'] = renderReveal;

  /* ---------- parts: покажи часть птицы (клюв, хвост, крыло) ---------- */
  const PART_LABELS = { beak: 'Клюв', tail: 'Хвост', wing: 'Крыло' };

  function renderParts(root, lv) {
    const bird = birds[lv.bird];
    const points = (C.PART_POINTS && C.PART_POINTS[lv.bird] && C.PART_POINTS[lv.bird][lv.part]) || [];
    // Три одинаковые крупные точки: ребёнок выбирает ту, где находится часть.
    const marks = points.map(([x, y], i) => `
      <button type="button" class="partdot" data-part="${lv.part}" data-i="${i}" data-answer="${i === 0 ? '1' : '0'}"
              data-x="${x}" data-y="${y}" style="left:${x}%; top:${y}%" aria-label="Место ${i + 1}"></button>`).join('');
    root.innerHTML = `<div class="scenein partscene">
      <div class="partcard">
        <span class="partpic">${imgFor(bird.img)}</span>
        ${marks}
        <span class="partlabel" hidden>${esc(PART_LABELS[lv.part] || '')}</span>
      </div>
    </div>`;
    setStatus('Найди часть птицы и нажми на неё.', '');

    // Точки считаем от реального положения нарисованной птицы на экране:
    // картинка не растягивается, её рамка и есть птица.
    const placeDots = () => {
      const card = root.querySelector('.partcard');
      const img = root.querySelector('.partpic img');
      if (!card || !img) return;
      const cb = card.getBoundingClientRect();
      const ib = img.getBoundingClientRect();
      if (!ib.width || !ib.height) return;
      $$('.partdot', root).forEach((dot) => {
        const px = parseFloat(dot.dataset.x);
        const py = parseFloat(dot.dataset.y);
        if (!Number.isFinite(px) || !Number.isFinite(py)) return;
        dot.style.left = `${ib.left - cb.left + (ib.width * px) / 100}px`;
        dot.style.top = `${ib.top - cb.top + (ib.height * py) / 100}px`;
      });
    };
    placeDots();
    // картинка могла ещё не загрузиться — пересчитываем, когда появится размер
    const imgEl = root.querySelector('.partpic img');
    if (imgEl) {
      if (!imgEl.complete) imgEl.addEventListener('load', placeDots, { once: true });
      if (imgEl.decode) imgEl.decode().then(placeDots).catch(() => {});
    }
    setTimeout(placeDots, 120);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(placeDots);
      ro.observe(root.querySelector('.partcard'));
      setTimeout(() => ro.disconnect(), 8000);
    }
    window.addEventListener('resize', placeDots, { passive: true });
    if (root.querySelector('.partpic img') && !root.querySelector('.partpic img').complete) {
      root.querySelector('.partpic img').addEventListener('load', placeDots, { once: true });
    }

    root.addEventListener('click', (e) => {
      const dot = e.target.closest('.partdot');
      if (!dot) return;
      sfx.tap();
      if (state.solved) {
        if (dot.dataset.answer === '1') say(`part-${lv.part}`, { text: PART_LABELS[lv.part] });
        return;
      }
      staticPex(2);
      if (dot.dataset.answer !== '1') {
        // мягко: подсветили не то место — показываем правильное, но разрешаем ещё раз
        gentleMiss(dot, lv);
        dot.classList.add('is-miss');
        const right = root.querySelector('.partdot[data-answer="1"]');
        if (right) {
          right.classList.add('hint-pulse');
          setTimeout(() => right.classList.remove('hint-pulse'), 1800);
        }
        return;
      }
      // попал: остальные точки убираем, к найденной части приписываем слово
      dot.classList.add('is-hit');
      $$('.partdot', root).forEach((el) => { if (el !== dot) el.classList.add('is-faded'); });
      const tag = root.querySelector('.partlabel');
      if (tag) {
        tag.hidden = false;
        tag.style.left = dot.style.left;
        tag.style.top = dot.style.top;
      }
      setStatus(`Это ${PART_LABELS[lv.part].toLowerCase()} птицы. Молодец!`, 'good');
      say(`bird-${lv.bird}`, { text: birdName(lv.bird) });
      setTimeout(() => say(`part-${lv.part}`, { text: PART_LABELS[lv.part] }), 900);
      success(dot, lv);
    });
  }
  RENDERERS['parts'] = renderParts;

  /* ---------- pattern: продолжи ряд ---------- */
  function renderPattern(root, lv) {
    const seq = lv.sequence.map((id) => `
      <span class="rowbird" aria-label="${esc(birdName(id))}">${imgFor(birds[id].img)}</span>`).join('');
    const cards = lv.options.map((id) => birdCard(id, { correct: id === lv.answer })).join('');
    root.innerHTML = `<div class="scenein rowstack">
      <div class="patternrow" aria-label="Ряд птиц">
        ${seq}
        <span class="rowbird is-unknown" aria-label="Какая птица следующая?">?</span>
      </div>
      <div class="grid-pics cols-3 rowopts">${cards}</div>
    </div>`;
    setStatus('Посмотри на ряд и выбери, кто будет следующим.', '');
    bindCards(root, lv, (card) => {
      if (card.dataset.bird === lv.answer) success(card, lv);
      else gentleMiss(card, lv);
    });
  }
  RENDERERS['pattern'] = renderPattern;

  /* ---------- vanish: кто исчез ---------- */
  /**
   * Сначала птицы сидят в ряд и их можно рассмотреть.
   * Через несколько секунд одна «улетает»: её место пустеет.
   * Внизу появляются три птицы — ребёнок нажимает ту, которой не стало.
   */
  function renderVanish(root, lv) {
    const slots = lv.birds.map((id) => {
      const b = birds[id];
      return `<span class="vslot" data-slot="${id}" aria-label="${esc(b.name)}">
        <span class="vslot__pic">${imgFor(b.img)}</span>
        <span class="vslot__name">${esc(b.name)}</span>
      </span>`;
    }).join('');
    const opts = lv.birds.map((id) => birdCard(id, {
      correct: id === lv.answer, cls: 'vanswer',
    })).join('');
    root.innerHTML = `<div class="scenein vanishstack">
      <div class="vanishrow" aria-label="Птицы на ветке">${slots}</div>
      <div class="vanishopts is-hidden" aria-label="Кто исчез?">${opts}</div>
    </div>`;

    let hidden = false;
    let timer = 0;
    const hideNow = () => {
      if (hidden) return;
      hidden = true;
      clearTimeout(timer);
      const slot = root.querySelector(`.vslot[data-slot="${lv.answer}"]`);
      if (slot) {
        slot.classList.add('is-gone');
        slot.innerHTML = `<span class="vslot__empty" aria-hidden="true">?</span>`;
      }
      root.querySelector('.vanishopts').classList.remove('is-hidden');
      setStatus('Кто исчез? Нажми на птицу, которой не стало.', '');
      sfx.soft();
    };
    root.addEventListener('vanish-now', hideNow);
    timer = setTimeout(hideNow, lv.peek || 3600);

    root.addEventListener('click', (e) => {
      const card = e.target.closest('.vanswer');
      if (!card) return;
      if (!hidden || state.solved) {
        if (card.dataset.bird) say(`bird-${card.dataset.bird}`, { text: birdName(card.dataset.bird) });
        sfx.tap();
        return;
      }
      sfx.tap();
      staticPex(2);
      const id = card.dataset.bird;
      if (id === lv.answer) {
        // возвращаем пропажу на место — так ребёнок видит, кого не хватало
        const slot = root.querySelector(`.vslot[data-slot="${id}"]`);
        if (slot) {
          slot.classList.remove('is-gone');
          slot.innerHTML = `<span class="vslot__pic">${imgFor(birds[id].img)}</span><span class="vslot__name">${esc(birdName(id))}</span>`;
          slot.classList.add('is-back');
        }
        success(card, lv);
      } else {
        say(`bird-${id}`, { text: birdName(id) });
        gentleMiss(card, lv);
      }
    });
  }
  RENDERERS['vanish'] = renderVanish;

  /* ---------- homes: разложи птиц по двум домикам ---------- */
  /**
   * Сверху летят птицы, снизу два домика: «Большие» и «Маленькие».
   * Нажимаем птицу (она подсвечивается и называет себя), затем домик:
   * верный — птица улетает в домик, неверный — мягкая подсказка.
   */
  function renderHomes(root, lv) {
    const isBig = (id) => !!(birds[id] && birds[id].big);
    const order = [];
    // перемешиваем так, чтобы большие и маленькие шли вперемешку
    lv.big.forEach((id, i) => order.push(id));
    lv.small.forEach((id, i) => order.splice(i * 2 + 1, 0, id));
    const all = lv.big.concat(lv.small);
    const mixed = order.filter((id, i, a) => a.indexOf(id) === i);
    const flyers = mixed.map((id) => `
      <button type="button" class="homebird" data-bird="${id}" aria-label="${esc(birdName(id))}">
        <span class="homebird__pic">${imgFor(birds[id].img)}</span>
      </button>`).join('');
    root.innerHTML = `<div class="scenein homescene">
      <div class="homefly" aria-label="Птицы, которым нужен домик">${flyers}</div>
      <div class="homerow">
        <button type="button" class="homecard homecard--big" data-house="big" aria-label="Большой домик">
          <span class="homecard__roof" aria-hidden="true"></span>
          <span class="homecard__name">Большие</span>
          <span class="homecard__slot" aria-hidden="true"></span>
        </button>
        <button type="button" class="homecard homecard--small" data-house="small" aria-label="Маленький домик">
          <span class="homecard__roof" aria-hidden="true"></span>
          <span class="homecard__name">Маленькие</span>
          <span class="homecard__slot" aria-hidden="true"></span>
        </button>
      </div>
    </div>`;
    setStatus('Нажми на птичку, потом на её домик.', '');

    let picked = null;
    let placed = 0;
    root.addEventListener('click', (e) => {
      const birdEl = e.target.closest('.homebird');
      const houseEl = e.target.closest('.homecard');
      if (birdEl) {
        if (state.solved || birdEl.classList.contains('is-placed')) return;
        $$('.homebird', root).forEach((b) => b.classList.toggle('is-picked', b === birdEl));
        picked = birdEl;
        sfx.tap();
        staticPex(1);
        say(`bird-${birdEl.dataset.bird}`, { text: birdName(birdEl.dataset.bird) });
        setStatus(`Куда посадим ${birdName(birdEl.dataset.bird).toLowerCase()}? Нажми на домик.`, '');
        return;
      }
      if (!houseEl) return;
      if (!picked) {
        sfx.soft();
        houseEl.classList.add('soft-wrong');
        setTimeout(() => houseEl.classList.remove('soft-wrong'), 800);
        setStatus('Сначала выбери птичку.', 'soft');
        return;
      }
      if (state.solved) return;
      const birdId = picked.dataset.bird;
      const right = isBig(birdId) ? 'big' : 'small';
      if (houseEl.dataset.house !== right) {
        gentleMiss(houseEl, lv);
        houseEl.classList.add('soft-wrong');
        setTimeout(() => houseEl.classList.remove('soft-wrong'), 800);
        setStatus(
          `${birdName(birdId)} — ${isBig(birdId) ? 'большая' : 'маленькая'} птица. Посмотри ещё раз.`,
          'soft'
        );
        return;
      }
      sfx.good();
      staticPex(2);
      picked.classList.remove('is-picked');
      picked.classList.add('is-placed');
      const slot = houseEl.querySelector('.homecard__slot');
      const mini = document.createElement('span');
      mini.className = 'homeslot__bird';
      mini.innerHTML = imgForCut(birds[birdId].img);
      slot.appendChild(mini);
      normalizeHomeSizes(root);
      houseEl.classList.add('is-filled');
      placed += 1;
      picked = null;
      if (placed === all.length) {
        setStatus('Молодец! Все птички в домиках.', 'good');
        success(houseEl, lv);
        return;
      }
      setStatus(`Молодец! Осталось ${all.length - placed} ${plural(all.length - placed, 'птичка', 'птички', 'птичек')}.`, 'good');
    });
  }
  RENDERERS['homes'] = renderHomes;

  /* ---------- catch: ловим птичек, снежинки не трогаем ---------- */
  /**
   * По сцене летают птицы и снежинки. Птицу поймали — она улетает с мягким
   * звуком и появляется снова в другом месте. На снежинку нажали — она тает,
   * без наказания. Все птицы пойманы (каждая хотя бы раз) — задание готово.
   */
  function renderCatch(root, lv) {
    const snowflake = (i) => `
      <span class="snowflake" data-snow="${i}" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none" stroke="#9cc3f0" stroke-width="3" stroke-linecap="round">
          <path d="M20 4v32M5.2 12l29.6 16M34.8 12 5.2 28"/>
          <path d="M20 9.5l-3.4-3.4M20 9.5l3.4-3.4M20 30.5l-3.4 3.4M20 30.5l3.4 3.4"/>
        </svg>
      </span>`;
    const birdsHtml = lv.birds.map((id, i) => `
      <button type="button" class="flybird" data-bird="${id}" aria-label="${esc(birdName(id))}">
        <span class="flybird__pic">${imgForCut(birds[id].img)}</span>
      </button>`).join('');
    const snowHtml = Array.from({ length: lv.snow }, (_, i) => snowflake(i)).join('');
    root.innerHTML = `<div class="scenein catchscene">
      <div class="catchsky" aria-label="Птицы и снежинки">
        <div class="catchfish">${snowHtml}</div>
        ${birdsHtml}
      </div>
    </div>`;
    setStatus(`Поймай всех птичек: ${lv.birds.length}. Снежинки не трогай.`, '');

    const rnd = (a, b) => a + Math.random() * (b - a);
    const placed = new Map(); // element -> {x, y, vx, vy}
    const sky = root.querySelector('.catchsky');
    const size = () => ({ w: sky.clientWidth, h: sky.clientHeight });
    const birdSize = () => Math.max(54, Math.min(150, Math.round(sky.clientWidth * 0.13)));

    // не даём двум фигурам появиться друг на друге
    function freeSpot(el, w, h, bw) {
      const others = [...placed.entries()].filter(([o]) => o !== el);
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const x = rnd(0, Math.max(0, w - bw));
        const y = rnd(0, Math.max(0, h - bw));
        const overlap = others.some(([, p]) => {
          const dx = x + bw / 2 - (p.x + p.bw / 2);
          const dy = y + bw / 2 - (p.y + p.bw / 2);
          return Math.hypot(dx, dy) < (bw + p.bw) * 0.62;
        });
        if (!overlap) return { x, y };
      }
      return { x: rnd(0, Math.max(0, w - bw)), y: rnd(0, Math.max(0, h - bw)) };
    }

    function park(el, initial) {
      const { w, h } = size();
      const s = birdSize();
      const bw = el.classList.contains('snowflake') ? s * 0.62 : s;
      const spot = initial ? freeSpot(el, w, h, bw) : freeSpot(el, w, h, bw);
      const x = spot.x;
      const y = spot.y;
      const speed = el.classList.contains('snowflake') ? rnd(8, 22) : rnd(14, 34);
      const ang = rnd(0, Math.PI * 2);
      el.style.width = `${bw}px`;
      el.style.height = `${bw}px`;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      placed.set(el, { x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, bw });
    }

    let raf = 0;
    let last = 0;
    const step = (t) => {
      if (!last) last = t;
      let dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const { w, h } = size();
      if (w > 0) {
        placed.forEach((p, el) => {
          if (el.classList.contains('is-gone') || el.classList.contains('is-melted')) return;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx); }
          if (p.x > w - p.bw) { p.x = w - p.bw; p.vx = -Math.abs(p.vx); }
          if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy); }
          if (p.y > h - p.bw) { p.y = h - p.bw; p.vy = -Math.abs(p.vy); }
          el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        });
      }
      raf = requestAnimationFrame(step);
    };

    const birdEls = $$('.flybird', root);
    const flakes = $$('.snowflake', root);
    [...birdEls, ...flakes].forEach((el) => park(el, true));
    raf = requestAnimationFrame(step);
    window.__STOP_SCENE__ = () => cancelAnimationFrame(raf);

    const caught = new Set();
    birdEls.forEach((b) => b.classList.add('is-flying'));

    root.addEventListener('click', (e) => {
      const flake = e.target.closest('.snowflake');
      if (flake) {
        if (flake.classList.contains('is-melted')) return;
        if (state.solved) return;
        sfx.soft();
        flake.classList.add('is-melted');
        setStatus('Это снежинка, она не птичка. Ловим только птичек.', 'soft');
        setTimeout(() => {
          if (state.solved) return;
          flake.classList.remove('is-melted');
          park(flake, false);
          // возвращаем подсказку задания: снежинку задели случайно
          setStatus(`Поймай всех птичек: ${lv.birds.length}. Снежинки не трогай.`, '');
        }, 700);
        return;
      }
      const birdEl = e.target.closest('.flybird');
      if (!birdEl) return;
      if (state.solved || birdEl.classList.contains('is-gone')) return;
      sfx.tap();
      staticPex(1);
      const id = birdEl.dataset.bird;
      say(`bird-${id}`, { text: birdName(id) });
      caught.add(id);
      birdEl.classList.add('is-gone');
      setTimeout(() => {
        // птичка улетела и возвращается в новое место
        if (state.solved) return;
        birdEl.classList.remove('is-gone');
        park(birdEl, false);
      }, 1600);
      const left = lv.birds.length - caught.size;
      if (left <= 0) {
        // все разные птицы пойманы: убираем снежинки и закрываем задание
        $$('.snowflake', root).forEach((f) => f.classList.add('is-melted'));
        success(birdEl, lv);
      } else {
        setStatus(`Поймал! Осталось ${left} ${plural(left, 'птичка', 'птички', 'птичек')}.`, 'good');
      }
    });
  }

  /* ---------- Птицы в домиках одной величины: сравнивать легче ---------- */
  function normalizeHomeSizes(root) {
    const slot = root.querySelector('.homecard__slot');
    if (!slot) return;
    const base = slot.clientWidth / 2.4;
    $$('.homeslot__bird', root).forEach((el) => {
      if (el.dataset.sized) return;
      el.dataset.sized = '1';
      el.style.width = `${base}px`;
      el.style.height = `${base}px`;
    });
  }
  RENDERERS['catch'] = renderCatch;



  /* ---------- clap-count: хлопни столько же раз, сколько птиц ---------- */
  function renderClapCount(root, lv) {
    const bird = birds[lv.bird];
    const items = Array.from({ length: lv.count }, () => `
      <span class="ccbird" aria-hidden="true">${imgFor(bird.img)}</span>`).join('');
    const dots = Array.from({ length: lv.count }, (_, i) => `
      <button type="button" class="clapdot" data-dot="${i}" data-answer="1" aria-label="Хлопок ${i + 1}">
        <span class="clapdot__n" aria-hidden="true">${C.UI.hand}</span>
      </button>`).join('');
    root.innerHTML = `<div class="scenein countstack clapcount">
      <div class="ccbirds" aria-label="${esc(bird.name)}">${items}</div>
      <div class="clapdots">${dots}</div>
    </div>`;
    setStatus('Посчитай птичек и нажми на ладошки столько же раз.', '');
    let done = 0;
    root.addEventListener('click', (e) => {
      const dot = e.target.closest('.clapdot');
      if (!dot) return;
      if (dot.classList.contains('is-checked')) return;
      dot.classList.add('is-checked', 'is-clap');
      // сначала называем птицу, потом звук хлопка — так счёт слышен
      say(`bird-${lv.bird}`, { text: bird.name });
      sfx.tap();
      done += 1;
      staticPex(2);
      if (done === lv.count) {
        success(dot, lv);
      } else {
        setStatus(`Хлопнул ${done} ${plural(done, 'раз', 'раза', 'раз')}. Ещё ${lv.count - done}.`, 'good');
      }
    });
  }
  RENDERERS['clapcount'] = renderClapCount;

  /* ---------- find / shadow ---------- */
  function renderFind(root, lv) {
    const lead = lv.lead ? `<div class="sample">
        <div class="card piccard leadcard" data-sample="${lv.lead}" role="group" aria-label="${esc(birdName(lv.lead))}">
          <span class="pic">${imgFor(birds[lv.lead].img)}</span>
          ${label(birdName(lv.lead))}
        </div>
        <div class="sample__tag">образец</div>
      </div>` : '';
    const cards = lv.options.map((id) => {
      const isSmall = !!lv.small && id !== lv.answer;
      return birdCard(id, {
        correct: id === lv.answer,
        shadow: lv.type === 'shadow',
        hideLabel: lv.type === 'shadow',
        cls: isSmall ? 'is-small' : '',
      });
    }).join('');
    root.innerHTML = lead
      ? `<div class="scenein leadstack">
          ${lead}
          <div class="grid-pics cols-${lv.options.length <= 2 ? 2 : 2} answersrow">${cards}</div>
        </div>`
      : `<div class="scenein"><div class="grid-pics cols-${lv.options.length <= 4 ? 2 : 3}">${cards}</div></div>`;
    if (lv.type === 'shadow') $$('.piccard', root).forEach((c) => { c.dataset.shadow = '1'; });
    bindCards(root, lv, (card) => {
      if (card.dataset.bird === lv.answer) {
        if (lv.type === 'shadow') {
          card.innerHTML = `<span class="pic">${imgFor(birds[lv.answer].img)}</span>${label(birdName(lv.answer))}`;
          card.classList.remove('is-secret');
        }
        success(card, lv);
      } else {
        gentleMiss(card, lv);
      }
    });
  }
  RENDERERS['find'] = renderFind;
  RENDERERS['shadow'] = renderFind;


  /* ---------- voices: послушай и найди птицу ---------- */
  function renderVoices(root, lv) {
    const cards = lv.options.map((id) => birdCard(id, { correct: id === lv.answer })).join('');
    root.innerHTML = `<div class="scenein voices">
      <button type="button" class="btn listenbtn" id="listen-sound" aria-label="Послушай голос">
        ${C.UI.speaker}<span>Послушай голос</span>
      </button>
      <div class="grid-pics cols-2">${cards}</div>
    </div>`;
    $('#listen-sound').addEventListener('click', () => {
      sfx.tap();
      say(lv.sound, { text: 'Птичка поёт.' });
      const btn = $('#listen-sound');
      btn.classList.add('is-ringing');
      setTimeout(() => btn.classList.remove('is-ringing'), 700);
    });
    bindCards(root, lv, (card) => {
      if (card.dataset.bird === lv.answer) success(card, lv);
      else gentleMiss(card, lv);
    });
  }
  RENDERERS['voices'] = renderVoices;

  /* ---------- words ---------- */
  function renderWords(root, lv) {
    const lead = lv.lead ? `<div class="sample">
        <div class="card piccard leadcard" data-sample="${lv.lead}" role="group" aria-label="${esc(birdName(lv.lead))}">
          <span class="pic">${imgFor(birds[lv.lead].img)}</span>
          ${label(birdName(lv.lead))}
        </div>
        <div class="sample__tag">образец</div>
      </div>` : '';
    const cards = lv.wordOptions.map((w) => `
      <button type="button" class="card wordcard" data-word="${w}" data-answer="${w === lv.answer ? '1' : '0'}" aria-label="${esc(wordName(w))}">${esc(wordName(w))}</button>`).join('');
    root.innerHTML = lead
      ? `<div class="scenein leadstack">
          ${lead}
          <div class="wordcol answersrow">${cards}</div>
        </div>`
      : `<div class="scenein"><div class="wordcol">${cards}</div></div>`;
    root.addEventListener('click', (e) => {
      // Образец (птица сверху) — не ответ: только называет себя.
      const sample = e.target.closest('[data-sample]');
      if (sample) {
        sfx.tap();
        say(`bird-${sample.dataset.sample}`, { text: birdName(sample.dataset.sample) });
        return;
      }
      const card = e.target.closest('[data-word]');
      if (!card) return;
      const w = card.dataset.word;
      say(`word-${w}`, { text: wordName(w) });
      sfx.tap();
      if (state.solved) return;
      if (w === lv.answer) {
        card.classList.add('is-checked');
        success(card, lv);
      } else {
        gentleMiss(card, lv);
      }
    });
  }
  RENDERERS['words'] = renderWords;

  /* ---------- feed ---------- */
  function renderFeed(root, lv) {
    const bird = lv.bird ? birds[lv.bird] : null;
    const left = bird
      ? `<div class="feed__bird">
          <div class="card piccard feedcard" data-sample="${lv.bird}" role="group" aria-label="${esc(bird.name)}">
            <span class="pic">${imgFor(bird.img)}</span>
            ${label(bird.name)}
          </div>
          <div class="feed__hint">Угости птичку</div>
        </div>`
      : `<div class="feed__bird">
          <div class="card piccard feedcard" data-sample="fat" role="group" aria-label="Сало">
            <span class="pic">${imgFor(foods.fat.img)}</span>
            ${label(foods.fat.name)}
          </div>
          <div class="feed__hint">Кто любит сало?</div>
        </div>`;

    const right = bird
      ? `<div class="foods">${lv.options.map((f) => foodCard(f, { correct: f === lv.answer })).join('')}</div>`
      : `<div class="grid-pics cols-3">${lv.options.map((id) => birdCard(id, { correct: id === lv.answer })).join('')}</div>`;

    root.innerHTML = `<div class="scenein feedstack">${left}${right}</div>`;
    bindCards(root, lv, (card) => {
      const ok = bird ? card.dataset.food === lv.answer : card.dataset.bird === lv.answer;
      if (ok) {
        card.classList.add('is-checked');
        success(card, lv);
        const target = $('.feedcard', root);
        if (target) target.classList.add('is-done');
      } else {
        gentleMiss(card, lv);
      }
    });
  }
  RENDERERS['feed'] = renderFeed;

  /* ---------- count ---------- */
  function renderCount(root, lv) {
    const bird = birds[lv.bird];
    const items = Array.from({ length: lv.count }, () => `
      <button type="button" class="bird" aria-label="${esc(bird.name)}">
        ${imgFor(bird.img)}
      </button>`).join('');
    // Ответ не должен всегда стоять на одном месте — перемешиваем варианты.
    const order = shuffleOptions(lv.options, lv.answer);
    const nums = order.map((w) => `
      <button type="button" class="card numopt" data-word="${w}" data-answer="${w === lv.answer ? '1' : '0'}" aria-label="${esc(wordName(w))}">
        <span class="numopt__n">${esc(wordName(w))}</span>
        <span class="numopt__w">${esc(countNoun(lv, w))}</span>
      </button>`).join('');
    // Птички-образец — крупно сверху, слова-ответы — мельче и ниже
    root.innerHTML = `<div class="scenein countstack">
      <div class="countscene">${items}</div>
      <div class="wordcol answersrow">${nums}</div>
    </div>`;
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.bird');
      if (b) {
        sfx.tap();
        say(`bird-${lv.bird}`, { text: bird.name });
        poke(b);
        return;
      }
      const card = e.target.closest('[data-word]');
      if (!card) return;
      const w = card.dataset.word;
      say(`word-${w}`, { text: `${wordName(w)} ${countNoun(lv, w)}`.trim() });
      sfx.tap();
      if (state.solved) return;
      if (w === lv.answer) {
        card.classList.add('is-checked');
        success(card, lv);
        const target = root.querySelector(`[data-answer]`);
        if (target) target.classList.add('is-done');
      } else {
        gentleMiss(card, lv);
      }
    });
  }

  /** Перемешивает варианты, но ответ не ставит всегда в центр. */
  function shuffleOptions(options, answer) {
    const out = options.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    // если ответ случайно оказался на прежнем месте — сдвигаем
    if (out.indexOf(answer) === options.indexOf(answer) && out.length > 1) {
      const pos = out.indexOf(answer);
      const target = (pos + 1) % out.length;
      [out[pos], out[target]] = [out[target], out[pos]];
    }
    return out;
  }

  function countNoun(lv, w) {
    const map = {
      'w-one': 'птица',
      'w-two': 'птицы',
      'w-three': 'птицы',
      'w-four': 'птицы',
      'w-five': 'птиц',
    };
    return map[w] || 'птиц';
  }
  RENDERERS['count'] = renderCount;

  /* ---------- Публичный хелпер (для тестов и инструментов) ---------- */
  function solveCurrent() {
    const lv = state.lv;
    if (!lv || state.solved) return false;
    const root = $('#scene');
    if (lv.type === 'reveal') {
      // «кто спрятался»: открыть нужно всех
      $$('.revealcard:not(.is-revealed)', root).forEach((c) => c.click());
      return true;
    }
    if (lv.type === 'clapcount') {
      // «посчитай и хлопни»: все ладошки
      $$('.clapdot:not(.is-checked)', root).forEach((c) => c.click());
      return true;
    }
    if (lv.type === 'pattern') {
      const card = root.querySelector('.piccard[data-answer="1"]');
      if (card) card.click();
      return true;
    }
    if (lv.type === 'catch') {
      // ловим по одной каждую птицу
      $$('.flybird:not(.is-gone)', root).forEach((b) => b.click());
      return true;
    }
    if (lv.type === 'homes') {
      $$('.homebird:not(.is-placed)', root).forEach((b) => {
        b.click();
        const id = b.dataset.bird;
        const big = !!(birds[id] && birds[id].big);
        const house = root.querySelector(`.homecard[data-house="${big ? 'big' : 'small'}"]`);
        if (house) house.click();
      });
      return true;
    }
    if (lv.type === 'parts') {
      const dot = root.querySelector('.partdot[data-answer="1"]');
      if (dot) dot.click();
      return true;
    }
    if (lv.type === 'vanish') {
      // ускоряем «исчезновение», если ещё рано, и нажимаем нужную птицу
      if (!root.querySelector('.vslot.is-gone')) root.dispatchEvent(new Event('vanish-now'));
      const opt = root.querySelector('.vanswer[data-answer="1"]');
      if (opt) opt.click();
      return true;
    }
    const answer = root.querySelector('[data-answer="1"]');
    if (answer) answer.click();
    return true;
  }

  /* ---------- Настройки ---------- */
  function openSettings() {
    $('#settings').hidden = false;
    renderSettings();
    $('#set-close').focus({ preventScroll: true });
  }

  function closeSettings() {
    $('#settings').hidden = true;
    saveSettings();
  }

  function renderSettings() {
    $$('#set-speed button').forEach((b) => {
      b.classList.toggle('is-on', Number(b.dataset.rate) === Number(state.settings.rate));
      b.setAttribute('aria-pressed', String(Number(b.dataset.rate) === Number(state.settings.rate)));
    });
    $$('[data-toggle]').forEach((b) => {
      const on = !!state.settings[b.dataset.toggle];
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-checked', String(on));
    });
    const jump = $('#set-jump');
    if (jump && !jump.children.length) {
      jump.innerHTML = levels.map((l, i) => `<button type="button" data-jump="${i}" title="${esc(l.title)}">${i + 1}</button>`).join('');
    }
    document.body.classList.toggle('no-labels', !state.settings.labels);
    document.body.classList.toggle('no-pexlabels', !state.settings.labels);
  }

  /* ---------- События ---------- */
  function bind() {
    bindPex();
    $('#start-settings').addEventListener('click', openSettings);

    /* ---------- Во весь экран: адресная строка не мешает на планшете ---------- */
    const fullBtns = [$('#start-full'), $('#lv-full')].filter(Boolean);
    const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    const syncFullBtns = () => {
      fullBtns.forEach((b) => {
        b.innerHTML = isFull() ? C.UI.exitfull : C.UI.full;
        b.setAttribute('aria-label', isFull() ? 'Выйти из полного экрана' : 'Во весь экран');
        b.title = b.getAttribute('aria-label');
        b.setAttribute('aria-pressed', isFull() ? 'true' : 'false');
      });
    };
    const toggleFull = () => {
      const el = document.documentElement;
      try {
        if (isFull()) {
          (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
        } else {
          const req = el.requestFullscreen || el.webkitRequestFullscreen;
          if (req) {
            const res = req.call(el, { navigationUI: 'hide' });
            if (res && res.catch) res.catch(() => {});
          }
        }
      } catch (e) { /* браузер может запретить — не мешаем играть */ }
    };
    fullBtns.forEach((b) => b.addEventListener('click', () => { sfx.tap(); toggleFull(); }));
    document.addEventListener('fullscreenchange', syncFullBtns);
    document.addEventListener('webkitfullscreenchange', syncFullBtns);
    const bootFullBtn = $('#start-full');
    if (bootFullBtn) bootFullBtn.innerHTML = C.UI.full;
    const lvFullBtn = $('#lv-full');
    if (lvFullBtn) lvFullBtn.innerHTML = C.UI.full;
    if (!document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) {
      // на iPhone полноэкранного режима для сайтов нет — кнопку не показываем
      fullBtns.forEach((b) => { b.hidden = true; });
    }
    $('#lv-settings').addEventListener('click', openSettings);

    $('#start-all').addEventListener('click', () => {
      sfx.tap();
      startQueue(levels.map((_, i) => i));
    });

    $('#sections').addEventListener('click', (e) => {
      const b = e.target.closest('[data-section]');
      if (!b) return;
      sfx.tap();
      startQueue(sectionLevels(b.dataset.section));
    });

    $('#lv-home').addEventListener('click', () => goStart(true));
    $('#lv-back').addEventListener('click', () => {
      if (state.pos > 0) {
        state.pos -= 1;
        openLevel(state.queue[state.pos]);
      } else {
        goStart(true);
      }
    });
    $('#btn-play').addEventListener('click', () => {
      const lv = state.lv;
      if (!lv) return;
      sfx.tap();
      say(questionKey(lv), { text: questionText(lv) });
    });
    $('#btn-skip').addEventListener('click', skipLevel);
    $('#btn-skip-top').addEventListener('click', skipLevel);
    $('#btn-next').addEventListener('click', advance);

    $('#final-again').addEventListener('click', () => {
      if (state.queue.length) startQueue(state.queue);
    });
    $('#final-sections').addEventListener('click', () => goStart(true));

    // настройки
    $$('#set-speed button').forEach((b) => b.addEventListener('click', () => {
      state.settings.rate = Number(b.dataset.rate);
      renderSettings();
      saveSettings();
      sfx.tap();
    }));
    $$('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.toggle;
      state.settings[k] = !state.settings[k];
      renderSettings();
      saveSettings();
      sfx.tap();
      if (k === 'labels' || k === 'pexSample') renderSettings();
    }));
    $('#set-jump').addEventListener('click', (e) => {
      const b = e.target.closest('[data-jump]');
      if (!b) return;
      closeSettings();
      // Прыжок к уровню: дальше идём по порядку до конца, прогресс честный.
      const from = Number(b.dataset.jump);
      startQueue(levels.map((_, i) => i).slice(from));
    });
    $('#set-close').addEventListener('click', closeSettings);
    $('#set-done').addEventListener('click', closeSettings);
    $('#settings').addEventListener('click', (e) => {
      if (e.target.id === 'settings') closeSettings();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('#settings').hidden) closeSettings();
    });
  }

  /* ---------- Старт ---------- */
  function boot() {
    loadSettings();
    $('#lv-home').innerHTML = C.UI.home;
    $('#lv-back').innerHTML = C.UI.back;
    $('#lv-settings').innerHTML = C.UI.gear;
    $('#btn-play').innerHTML = C.UI.play;
    $('#btn-skip').innerHTML = C.UI.skip + '<span>Пропустить</span>';
    $('#btn-skip-top').innerHTML = C.UI.skip + '<span>Пропустить</span>';
    $('#set-close').innerHTML = C.UI.check;
    buildStart();
    bind();
    renderSettings();
    show('start');
    renderBuild();

    warmAudio();
    tts.init();
    const unlock = () => {
      sfx.get();
      document.removeEventListener('pointerdown', unlock, true);
    };
    document.addEventListener('pointerdown', unlock, true);

    // короткое приветствие на старте
    setTimeout(() => {
      if (state.screen === 'start') say('hello', { text: 'Зимующие птицы. Нажми на птичку, и я назову её.' });
    }, 500);

    window.__APP__ = { state, levels, BUILD, say, openLevel, startQueue, goStart, solveCurrent, skipLevel, tts, speakBrowser };
    document.documentElement.dataset.ready = '1';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
