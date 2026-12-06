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

    $('#start-all').innerHTML = `${C.UI.play}<span>ВСЕ ${levels.length} УРОВНЕЙ ПО ПОРЯДКУ ▶</span>`;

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
    'q-shadow': 'Кто спрятался? Нажми на тень.',
    'q-migr': 'Какая птица не зимует у нас? Нажми на неё.',
    'q-yellow': 'У кого жёлтая грудка? Нажми на птицу.',
    'q-red': 'У кого красная грудка? Нажми на птицу.',
    'q-big': 'Кто больше всех? Нажми на большую птицу.',
    'q-chirp': 'Кто чирикает? Нажми на птицу.',
    'q-caw': 'Кто каркает? Нажми на птицу.',
    'q-verb': 'Что делает ворона? Выбери слово.',
    'q-lask': 'Назови ласково. Выбери слово.',
    'q-feed-sun': 'Покорми синицу. Дай ей семечко.',
    'q-feed-berry': 'Покорми снегиря. Дай ему ягодку.',
    'q-feed-fat': 'Кого угостим салом? Нажми на птицу.',
    'q-count': 'Посчитай птичек. Выбери слово.',
    'q-story': 'Собери предложение. Нажимай по порядку.',
    'q-clap': 'Хлопни: нажми на все кружочки.',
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
      <div class="pex__step" data-pex="${k}">
        ${C.PEX[k] || ''}
        <span>${esc(C.PEX_LABELS[k] || k)}</span>
      </div>`).join('');
    host.dataset.steps = keys.join(',');
    if (!state.settings.pexSample) {
      $$('.pex__step', host).forEach((el) => el.classList.add('is-current'));
      return;
    }
    $$('.pex__step', host).forEach((el, i) => {
      pexTimers.push(setTimeout(() => el.classList.add('is-current'), 90 + i * 170));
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
    state.lv = lv;
    state.attempts = 0;
    state.solved = false;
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
    const scene = $('#scene');
    scene.className = 'scene';
    scene.innerHTML = '';
    scene.dataset.type = lv.type;
    scene.dataset.level = lv.id;

    RENDERERS[lv.type](scene, lv);
    // Вопрос не читается сам: только по кнопке ▶
  }

  function statusFor(lv) {
    if (lv.type === 'find' || lv.type === 'shadow') return 'Посмотри на картинки и нажми на нужную.';
    if (lv.type === 'words') return 'Выбери слово.';
    if (lv.type === 'feed') return 'Выбери еду.';
    if (lv.type === 'count') return 'Посчитай и выбери слово.';
    if (lv.type === 'story') return 'Нажимай на плитки по порядку.';
    if (lv.type === 'match') return 'Нажми на птицу, потом на еду.';
    if (lv.type === 'clap') return 'Нажми на каждый кружочек по порядку.';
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
    card.classList.add('is-checked', 'is-done');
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

  function skipLevel() {
    setStatus('Пропустили. Ничего страшного.', '');
    $('#btn-next').hidden = false;
    $('#btn-next').focus({ preventScroll: true });
    $('#progress-bar').style.width = `${((state.pos + 1) / state.queue.length) * 100}%`;
    state.solved = true;
    $$('.card[data-answer]', $('#scene')).forEach((el) => {
      el.classList.add('is-done');
    });
    sfx.soft();
  }

  /* ---------- find / shadow ---------- */
  function renderFind(root, lv) {
    const lead = lv.lead ? `<div class="sample">
        <div class="card piccard leadcard" data-sample="${lv.lead}" role="group" aria-label="${esc(birdName(lv.lead))}">
          <span class="pic">${imgFor(birds[lv.lead].img)}</span>
          ${label(birdName(lv.lead))}
        </div>
        <div class="sample__tag">образец</div>
      </div>` : '';
    const cards = lv.options.map((id) => birdCard(id, {
      correct: id === lv.answer,
      shadow: lv.type === 'shadow',
      hideLabel: lv.type === 'shadow',
    })).join('');
    root.innerHTML = `<div class="scenein ${lead ? 'split' : ''}">
      ${lead}
      <div class="grid-pics cols-${lv.options.length <= 4 ? 2 : 3}">${cards}</div>
    </div>`;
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
    root.innerHTML = `<div class="scenein ${lead ? 'split' : ''}">
      ${lead}
      <div class="wordcol">${cards}</div>
    </div>`;
    root.addEventListener('click', (e) => {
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

    root.innerHTML = `<div class="scenein feed">${left}${right}</div>`;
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
    const nums = lv.options.map((w) => `
      <button type="button" class="card numopt" data-word="${w}" data-answer="${w === lv.answer ? '1' : '0'}" aria-label="${esc(wordName(w))}">
        <span class="numopt__n">${esc(wordName(w))}</span>
        <span class="numopt__w">${esc(countNoun(lv, w))}</span>
      </button>`).join('');
    root.innerHTML = `<div class="scenein split countsplit">
      <div class="countscene">${items}</div>
      <div class="wordcol">${nums}</div>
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

  /* ---------- story ---------- */
  function renderStory(root, lv) {
    const slots = lv.answer.map((_, i) => `<div class="slot" data-slot="${i}"><span class="slot__n">${i + 1}</span></div>`).join('');
    const chips = lv.chips.map((id) => {
      const isBird = !!birds[id];
      return `<button type="button" class="card chip" data-chip="${id}" data-kind="${isBird ? 'bird' : 'word'}" aria-label="${esc(chipLabel(id))}">
        ${isBird ? `<span class="chip__pic">${imgFor(birds[id].img)}</span>` : ''}
        <span class="chiptext">${esc(chipLabel(id))}</span>
      </button>`;
    }).join('');
    root.innerHTML = `<div class="scenein seqwrap">
      <div class="slots">${slots}</div>
      <div class="chips">${chips}</div>
      <div class="sentence" id="sentence"></div>
    </div>`;
    $$('.chip', root).forEach((c) => {
      c.dataset.answer = lv.answer.includes(c.dataset.chip) ? '1' : '0';
    });

    const picked = [];
    root.addEventListener('click', (e) => {
      const slot = e.target.closest('.slot.is-filled');
      if (slot && !state.solved) {
        const chipId = slot.dataset.chip;
        slot.classList.remove('is-filled', 'is-done');
        slot.removeAttribute('data-chip');
        slot.innerHTML = `<span class="slot__n">${Number(slot.dataset.slot) + 1}</span>`;
        const idx = picked.indexOf(chipId);
        if (idx >= 0) picked.splice(idx, 1);
        const chip = root.querySelector(`[data-chip="${chipId}"]`);
        if (chip) chip.classList.remove('is-used');
        sfx.soft();
        return;
      }
      const chip = e.target.closest('[data-chip]');
      if (!chip) return;
      if (state.solved) {
        say(chipVoiceKey(chip.dataset.chip), { text: chipLabel(chip.dataset.chip) });
        return;
      }
      if (chip.classList.contains('is-used')) return;
      const id = chip.dataset.chip;
      if (picked.length >= lv.answer.length) return;
      picked.push(id);
      chip.classList.add('is-used');
      say(chipVoiceKey(id), { text: chipLabel(id) });
      const slotEl = root.querySelector(`.slot[data-slot="${picked.length - 1}"]`);
      if (slotEl) {
        slotEl.classList.add('is-filled');
        slotEl.dataset.chip = id;
        const isBird = !!birds[id];
        slotEl.innerHTML = `<span class="slot__n">${picked.length}</span>
          <span class="chipin">${isBird ? imgFor(birds[id].img) : ''}<span class="lbl">${esc(chipLabel(id))}</span></span>`;
      }
      if (picked.length === lv.answer.length) {
        const right = picked.every((x, i) => x === lv.answer[i]);
        if (right) {
          const sentence = $('#sentence');
          sentence.textContent = lv.phraseText || '';
          const last = root.querySelector('.slot:last-child');
          success(last, lv);
          say(`bird-${lv.answer[0]}`, { text: lv.phraseText || '' });
        } else {
          setTimeout(() => {
            $('#sentence').textContent = '';
            picked.length = 0;
            $$('.slot', root).forEach((s) => {
              s.classList.remove('is-filled', 'is-done');
              s.removeAttribute('data-chip');
              s.innerHTML = `<span class="slot__n">${Number(s.dataset.slot) + 1}</span>`;
            });
            $$('.chip', root).forEach((c) => c.classList.remove('is-used'));
          }, 650);
          if (last) gentleMiss(last, lv);
        }
      }
    });
  }

  function chipLabel(id) {
    return birds[id] ? birds[id].name : wordName(id);
  }
  function chipVoiceKey(id) {
    return birds[id] ? `bird-${id}` : `word-${id}`;
  }
  RENDERERS['story'] = renderStory;

  /* ---------- match ---------- */
  function renderMatch(root, lv) {
    const left = lv.pairs.map(([b]) => b);
    const right = lv.pairs.map(([, f]) => f);
    const shuffled = shuffleDifferent(right);
    root.innerHTML = `<div class="scenein">
      <div class="matchwrap">
        <svg class="matchlinks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="matchcol">${left.map((id) => birdCard(id, { cls: 'matchcard' })).join('')}</div>
        <div class="matchcol">${shuffled.map((id) => foodCard(id, { cls: 'matchcard' })).join('')}</div>
      </div>
    </div>`;
    $$('.card', root).forEach((c) => { c.dataset.side = c.dataset.bird ? 'bird' : 'food'; c.dataset.answer = '1'; });

    let chosen = null;
    let done = 0;
    root.addEventListener('click', (e) => {
      const card = e.target.closest('.card');
      if (!card || state.solved || card.classList.contains('is-matched')) return;
      say(card.dataset.bird ? `bird-${card.dataset.bird}` : `food-${card.dataset.food}`, {
        text: card.dataset.bird ? birdName(card.dataset.bird) : foodName(card.dataset.food),
      });
      sfx.tap();
      if (!chosen) {
        chosen = card;
        card.classList.add('is-selected');
        return;
      }
      if (chosen === card) {
        chosen.classList.remove('is-selected');
        chosen = null;
        return;
      }
      if (chosen.dataset.side === card.dataset.side) {
        chosen.classList.remove('is-selected');
        chosen = card;
        card.classList.add('is-selected');
        return;
      }
      const birdId = chosen.dataset.bird || card.dataset.bird;
      const foodId = chosen.dataset.food || card.dataset.food;
      const pair = lv.pairs.find(([b]) => b === birdId);
      if (pair && pair[1] === foodId) {
        chosen.classList.remove('is-selected');
        chosen.classList.add('is-matched');
        card.classList.add('is-matched');
        const wrap = $('.matchwrap', root);
        const svg = $('.matchlinks', root);
        drawLine(wrap, svg, chosen, card);
        chosen = null;
        done += 1;
        if (done === lv.pairs.length) {
          success(card, lv);
        } else {
          sfx.good();
          setStatus('Соединено! Ещё парочку.', 'good');
        }
      } else {
        chosen.classList.remove('is-selected');
        chosen = null;
        gentleMiss(card, lv);
      }
    });
  }

  function shuffleDifferent(arr) {
    if (arr.length < 2) return arr.slice();
    if (arr.length === 2) return [arr[1], arr[0]];
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function drawLine(wrap, svg, a, b) {
    if (!wrap || !svg) return;
    const w = wrap.getBoundingClientRect();
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const x1 = ((ra.right - w.left) / w.width) * 100;
    const y1 = ((ra.top + ra.height / 2 - w.top) / w.height) * 100;
    const x2 = ((rb.left - w.left) / w.width) * 100;
    const y2 = ((rb.top + rb.height / 2 - w.top) / w.height) * 100;
    const ns = 'http://www.w3.org/2000/svg';
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x1.toFixed(2));
    line.setAttribute('y1', y1.toFixed(2));
    line.setAttribute('x2', x2.toFixed(2));
    line.setAttribute('y2', y2.toFixed(2));
    svg.appendChild(line);
  }
  RENDERERS['match'] = renderMatch;


  /* ---------- clap: хлопни столько раз ---------- */
  function renderClap(root, lv) {
    const bird = birds[lv.bird];
    // Кружочки нарочно без цифр: считаем хлопки, а не читаем числа.
    const dots = Array.from({ length: lv.dots }, (_, i) => `
      <button type="button" class="clapdot" data-dot="${i}" aria-label="Хлопок ${i + 1}">
        <span class="clapdot__n" aria-hidden="true">${C.UI.hand}</span>
      </button>`).join('');
    root.innerHTML = `<div class="scenein clapwrap">
      <div class="clapbird card piccard" data-bird="${lv.bird}" role="group" aria-label="${esc(bird.name)}">
        <span class="pic">${imgFor(bird.img)}</span>
        ${label(bird.name)}
      </div>
      <div class="clapdots">${dots}</div>
    </div>`;
    const pressed = new Set();
    const dotEls = $$('.clapdot', root);
    dotEls.forEach((d) => { d.dataset.answer = '1'; });
    root.addEventListener('click', (e) => {
      const dot = e.target.closest('.clapdot');
      if (dot) {
        if (pressed.has(dot.dataset.dot)) return;
        pressed.add(dot.dataset.dot);
        dot.classList.add('is-clap');
        clapSound(pressed.size);
        // «хлопнуть» засчитываем, когда нажаты все кружочки
        if (pressed.size === dotEls.length) {
          dotEls.forEach((d) => d.classList.add('is-checked'));
          success(dotEls[dotEls.length - 1], lv);
        }
        return;
      }
      const card = e.target.closest('[data-bird]');
      if (card) {
        say(`bird-${lv.bird}`, { text: bird.name });
      }
    });
  }

  function clapSound(n) {
    const base = 196 * Math.pow(2, (n % 3) / 12);
    sfx.tone(base, 0.09, 0, 0.035, 'triangle');
    sfx.tone(base * 1.5, 0.12, 0.03, 0.025, 'sine');
  }
  RENDERERS['clap'] = renderClap;


  /* ---------- Публичный хелпер (для тестов и инструментов) ---------- */
  function solveCurrent() {
    const lv = state.lv;
    if (!lv || state.solved) return false;
    const root = $('#scene');
    if (lv.type === 'match') {
      lv.pairs.forEach(([b, f]) => {
        const left = root.querySelector(`[data-bird="${b}"]`);
        const right = root.querySelector(`[data-food="${f}"]`);
        if (left && right) { left.click(); right.click(); }
      });
    } else if (lv.type === 'clap') {
      $$('.clapdot', root).forEach((d) => d.click());
    } else if (lv.type === 'story') {
      lv.answer.forEach((id) => {
        const chip = root.querySelector(`[data-chip="${id}"]`);
        if (chip) chip.click();
      });
    } else {
      const answer = root.querySelector('[data-answer="1"]');
      if (answer) answer.click();
    }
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
    $('#start-settings').addEventListener('click', openSettings);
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
