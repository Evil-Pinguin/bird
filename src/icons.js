/* ============================================================
   SVG-иконки и ПЕКС-пиктограммы (нарисованы, не эмодзи)
   ============================================================ */

const S = (body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" ${extra}>${body}</svg>`;

/* ПЕКС — простая рисуночная пиктограмма: тёмный контур на белом */
const ST = 'fill="none" stroke="#2E2E2E" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"';
const FL = 'fill="#2E2E2E"';

const PEX = {
  /* Смотри — глаз */
  look: S(
    `<path d="M8 32c6-8.5 14-13 24-13s18 4.5 24 13c-6 8.5-14 13-24 13S14 40.5 8 32Z" ${ST}/>` +
      `<circle cx="32" cy="32" r="7.5" ${ST}/><circle cx="32" cy="32" r="2.6" ${FL}/>`
  ),
  /* Слушай — ухо */
  listen: S(
    `<path d="M40 12c-12-2.5-22 5.5-22 17 0 7 3.6 10.6 8 12.6 3.4 1.6 4.4 3.2 4.4 6.2 0 3.6 2.4 6.2 6.2 6.2 3.4 0 5.6-1.8 6.6-4.6" ${ST}/>` +
      `<path d="M28 26.5c1.4-4.4 6.2-6.6 10.2-4.8 3.4 1.5 5 5.4 3.8 8.9-1.2 3.4-4.6 4.6-6.2 7.2" ${ST}/>` +
      `<circle cx="30.5" cy="35" r="1.6" ${FL}/>`
  ),
  /* Найди — лупа над точками */
  find: S(
    `<circle cx="28" cy="27" r="13" ${ST}/><path d="m38 37 12 12" ${ST} stroke-width="6"/>` +
      `<circle cx="23" cy="27" r="1.7" ${FL}/><circle cx="33" cy="27" r="1.7" ${FL}/>` +
      `<path d="M23 32.4c3.2 2.8 6.8 2.8 10 0" ${ST} stroke-width="3.4"/>`
  ),
  /* Нажми — палец касается круга */
  tap: S(
    `<circle cx="32" cy="21" r="6.4" ${ST}/>` +
      `<circle cx="32" cy="21" r="11.4" ${ST} stroke-dasharray="2 7" stroke-width="3.4"/>` +
      `<path d="M29.4 30v10.6a8.6 8.6 0 1 0 17.2 0v-3.2" ${ST}/>` +
      `<path d="M21 26.5c-1.6-5.6.4-11.4 4.6-14.6" ${ST} stroke-width="3.4"/>`
  ),
  /* Выбери — две карточки и галочка */
  choose: S(
    `<rect x="7" y="14" width="21" height="17" rx="4" ${ST}/><rect x="7" y="38" width="21" height="17" rx="4" ${ST}/>` +
      `<rect x="35" y="14" width="22" height="17" rx="4" ${ST} stroke-dasharray="1 6"/>` +
      `<path d="m39 46 6 6 12-13" ${ST} stroke-width="5.2"/>`
  ),
  /* Посчитай — 1 2 3 */
  count: S(
    `<path d="M14 20v22" ${ST} stroke-width="5"/>` +
      `<path d="M27 20c-3.4 2-5.2 3.6-6.6 5.6M27 26v16h-8" ${ST}/>` +
      `<path d="M39 20h9l-6 8.4c4.4 0 7 2.6 7 6 0 3.8-3 6.4-7 6.4-2.8 0-5-1-6.4-2.6" ${ST}/>` +
      `<circle cx="54" cy="20" r="2" ${FL}/>`
  ),
  /* Покорми — семечко в ладони */
  feed: S(
    `<path d="M10 40c4-3 9-4.4 14-4.4h8.4" ${ST}/>` +
      `<path d="M8 54c8 3.6 26 3.6 34 0l12-8c2.4-1.7 2-5-1-6.2-2-.8-4.2-.4-5.8 1L40 47.6" ${ST}/>` +
      `<ellipse cx="30" cy="20" rx="7.4" ry="9.6" transform="rotate(-18 30 20)" ${ST}/>` +
      `<path d="M30 14.8v10.4" ${ST} stroke-width="2.6"/>`
  ),
  /* Соедини — две точки и линия */
  match: S(
    `<rect x="8" y="12" width="20" height="16" rx="4" ${ST}/><rect x="36" y="36" width="20" height="16" rx="4" ${ST}/>` +
      `<path d="M27 22c8 0 4 22 10 22" ${ST} stroke-dasharray="5 6"/>` +
      `<circle cx="41" cy="22" r="4" ${ST}/><circle cx="23" cy="42" r="4" ${ST}/>`
  ),
  /* По порядку — 1 2 3 в ряд */
  order: S(
    `<rect x="6" y="22" width="15" height="20" rx="3.4" ${ST}/><rect x="25" y="22" width="15" height="20" rx="3.4" ${ST}/><rect x="44" y="22" width="15" height="20" rx="3.4" ${ST}/>` +
      `<path d="M11.5 34v-6l-2 1.4M28 29h4.4l-3.4 5c2.4 0 3.6 1.2 3.6 3 0 2-1.6 3.2-3.8 3.2-1.4 0-2.6-.5-3.3-1.4M48.4 29c-2 1.2-3 2-3.8 3.2M48.4 32.2v6h-4.4" ${ST} stroke-width="2.6"/>`
  ),
  /* Скажи — речевое облако */
  say: S(
    `<path d="M12 18c0-3.4 2.8-6 6.4-6h27c3.6 0 6.4 2.6 6.4 6v14c0 3.4-2.8 6-6.4 6H32l-9 8v-8h-4.6c-3.6 0-6.4-2.6-6.4-6Z" ${ST}/>` +
      `<path d="M22 26.5h20M22 33h13" ${ST}/>`
  ),
  /* Подумай — облачко-мысль */
  think: S(
    `<path d="M20 22c0-5 4.2-9 9.6-9 4 0 7.4 2.2 8.8 5.4 1 .4 1.8 1 2.4 1.8 3.4.6 6 3.4 6 6.8 0 4-3.2 7-7.2 7H24c-4.6 0-8.2-3.2-8.2-7.2 0-2 .9-3.8 2.4-4.8Z" ${ST}/>` +
      `<circle cx="20" cy="42" r="4.4" ${ST}/><circle cx="13" cy="53" r="2.6" ${ST}/>`
  ),
  /* Хлопни — две ладони */
  clap: S(
    `<path d="M23 34c0-9.4 4.6-17 11-17 4.4 0 7 3 7 7.6" ${ST}/>` +
      `<path d="M41 31c2.2 1.8 3.6 4.8 3.6 8.2 0 7.6-5.8 13.4-13.6 13.4-6.6 0-11-3.6-11-8.8 0-3.4 1.8-6.2 4.6-7.4" ${ST}/>` +
      `<path d="M11 22.5 16.4 25M53 22.5 47.6 25M32 9.5v5.4M15 11l3.6 3.8M49 11l-3.6 3.8" ${ST} stroke-width="3.6"/>`
  ),
};

/* Иконки интерфейса */
const UI = {
  logo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="#EAF1FE"/>
    <path d="M18 40c0-10 6-19 17-19 8 0 13 5.6 13 12.6 0 8.6-7 14.4-15 14.4-4 0-7-1.6-9-4.4Z" fill="#2F6BDB"/>
    <path d="M47 36c4-.6 6.4-2 8-4-2.6-.6-5-.2-7 1.2Z" fill="#2456B3"/>
    <circle cx="40" cy="29" r="2.3" fill="#fff"/>
    <path d="M26 42c4 3 9 4 14 3.4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M47 40c2.6 1 4.6 2.6 6 4.4" stroke="#2F6BDB" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`,
  play: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2c0-.9 1-1.4 1.7-.9l9.6 6.8c.6.4.6 1.4 0 1.8l-9.6 6.8c-.7.5-1.7 0-1.7-.9Z"/></svg>`,
  home: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 11 8-7 8 7"/><path d="M6.5 9.6V19a1 1 0 0 0 1 1h3V14h3v6h3a1 1 0 0 0 1-1V9.6"/></svg>`,
  back: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>`,
  gear: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 14.4a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 8.6a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9.1a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.06a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.2Z"/></svg>`,
  skip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 6 6.5 6L5 18"/><path d="m13 6 6.5 6L13 18"/></svg>`,
  next: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>`,
  star: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.76 5.85 6.24.78-4.6 4.33 1.2 6.24L12 16.8l-5.6 3-1.2-6.24L.6 9.23l6.24-.78z" fill="#E8B94A"/></svg>`,
  eye: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>`,
  ear: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3.6A8 8 0 0 0 4 11.4c0 2.6 1.3 4 3 4.8 1.2.6 1.6 1.2 1.6 2.3 0 1.4.9 2.3 2.3 2.3 1.3 0 2.1-.7 2.4-1.7"/><path d="M10.6 11c.5-1.7 2.3-2.5 3.8-1.8 1.3.6 1.9 2 1.4 3.3-.4 1.3-1.7 1.7-2.3 2.7"/></svg>`,
  book: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 4.5h5c2 0 3.5 1.2 3.5 3v12c0-1.8-1.5-3-3.5-3h-5Z"/><path d="M20.5 4.5h-5c-2 0-3.5 1.2-3.5 3v12c0-1.8 1.5-3 3.5-3h5Z"/></svg>`,
  feed: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 15c1.5-1 3-1.4 4.6-1.4h3" /><path d="M3.6 19.6c2.7 1.2 8.6 1.2 11.3 0l4.6-2.9c.9-.6.7-1.9-.4-2.3-.7-.3-1.5-.2-2 .4l-1.9 1.5"/><ellipse cx="11.4" cy="7.6" rx="2.6" ry="3.4" transform="rotate(-18 11.4 7.6)"/></svg>`,
  count: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5v9" stroke-width="2.6"/><path d="M10.4 7.2c-1 .6-1.6 1.1-2 1.8M10.4 9v7.5H7.9"/><path d="M15 7.6h3.4l-2.3 3.2c1.7 0 2.7 1 2.7 2.4 0 1.4-1.1 2.4-2.7 2.4-1 0-1.9-.4-2.4-1"/></svg>`,
  story: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.6" y="6" width="18.8" height="13" rx="2.4"/><path d="m6.5 15 3.5-3.4 3 2.8 2.4-2 2.4 2.6"/><circle cx="8.4" cy="9.6" r="1.1"/></svg>`,
  /* Части птицы — птица с выделенным клювом */
  parts: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 13.4c0-3.4 2.6-5.6 5.6-5.6 1.9 0 3.4.8 4.5 2.3l2.6-.4-1.5 2.2c.4.8.6 1.6.6 2.5 0 3.4-2.6 5.9-6 5.9h-5.8Z"/><path d="m10.8 10.6 4.1-.7" stroke-width="2.4"/><circle cx="11.6" cy="8.4" r=".95" fill="#2F6BDB" stroke="none"/></svg>`,
  /* Продолжи ряд — чередование */
  pattern: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.6" y="10" width="5.6" height="5.6" rx="1.4"/><circle cx="12" cy="12.8" r="2.8"/><rect x="15.8" y="10" width="5.6" height="5.6" rx="1.4"/><circle cx="5.4" cy="5.4" r="1.2" fill="#2F6BDB" stroke="none"/><circle cx="12" cy="5.4" r="1.2" fill="#2F6BDB" stroke="none"/><circle cx="18.6" cy="5.4" r="1.2" fill="#2F6BDB" stroke="none"/></svg>`,
  /* Кто исчез — пустая карточка в ряду */
  vanish: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.6" y="8" width="6" height="8.4" rx="1.4"/><rect x="9.2" y="8" width="6" height="8.4" rx="1.4" stroke-dasharray="1.4 2.4"/><rect x="15.8" y="8" width="6" height="8.4" rx="1.4"/><path d="M4 4.4h16.4" stroke-dasharray="2 2.6" opacity=".6"/></svg>`,
  /* Поймай птичку — птица и снежинка */
  catch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15c0-4 3.4-7 7.6-7 3.8 0 6.4 2.2 6.4 5.4 0 3.6-3 6-6.4 6-1.8 0-3.2-.6-4.2-1.6"/><path d="M18.4 12.2l2.2-1.2-2.2-1" /><circle cx="16" cy="10.4" r=".9" fill="#2F6BDB" stroke="none"/><path d="M3.6 5.4v4M1.6 7.4h4" stroke-width="1.6"/><path d="M4.4 6.2l2 2M6.4 6.2l-2 2" stroke-width="1.2"/></svg>`,
  /* Два домика — большой и маленький */
  houses: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 10.6 7.4 7l4.6 3.6v8.2H2.8Z"/><path d="M5.6 15.4h3.6" /><path d="M13.6 11.8 16.8 9.4 20 11.8v7H13.6Z" stroke-width="1.7"/><path d="M15.8 15.2h2" stroke-width="1.7"/></svg>`,
  hand: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 11V5.6a1.6 1.6 0 0 1 3.2 0V10"/><path d="M11.7 9.4V4.8a1.5 1.5 0 0 1 3 0v4.6"/><path d="M14.7 9.6V6.4a1.5 1.5 0 0 1 3 0v7.2c0 3.8-2.6 6.6-6.4 6.6h-1c-2 0-3.4-.9-4.4-2.5L3.2 13c-.6-1-.3-2.2.7-2.7.9-.5 2-.2 2.6.6l2 2.6"/></svg>`,
  full: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5.4A1.4 1.4 0 0 1 5.4 4H9"/><path d="M15 4h3.6A1.4 1.4 0 0 1 20 5.4V9"/><path d="M20 15v3.6a1.4 1.4 0 0 1-1.4 1.4H15"/><path d="M9 20H5.4A1.4 1.4 0 0 1 4 18.6V15"/></svg>`,
  exitfull: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.4 4v4.2a1.2 1.2 0 0 1-1.2 1.2H4"/><path d="M14.6 4v4.2a1.2 1.2 0 0 0 1.2 1.2H20"/><path d="M20 14.6h-4.2a1.2 1.2 0 0 0-1.2 1.2V20"/><path d="M4 14.6h4.2a1.2 1.2 0 0 1 1.2 1.2V20"/></svg>`,
  arrow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2F6BDB" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.4 4.3L19 7.4"/></svg>`,
  speaker: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.6h3.4L13 5.4v13.2L7.4 14.4H4Z"/><path d="M16.6 9a4.3 4.3 0 0 1 0 6"/><path d="M19.3 6.4a8 8 0 0 1 0 11.2"/></svg>`,
};

function birdShadow(birdId) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"><use href="#shadow-${birdId}"/></svg>`;
}

/* Запасные рисунки (SVG), если картинка не встроена */
const FALLBACK_ART = {
  'food-seeds': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" aria-hidden="true">
    <ellipse cx="120" cy="184" rx="66" ry="7" fill="#F2F4F7"/>
    <path d="M74 108h92l-8 62a9 9 0 0 1-9 8h-58a9 9 0 0 1-9-8z" fill="#EDF1F6" stroke="#CBD5E3" stroke-width="3.5"/>
    <path d="M74 108h92" stroke="#D8E0EB" stroke-width="3.5"/>
    <g fill="#4B4B4B">
      <ellipse cx="98" cy="74" rx="10" ry="16" transform="rotate(-22 98 74)"/>
      <ellipse cx="124" cy="62" rx="10" ry="16" transform="rotate(6 124 62)"/>
      <ellipse cx="150" cy="76" rx="10" ry="16" transform="rotate(24 150 76)"/>
      <ellipse cx="110" cy="92" rx="9" ry="15" transform="rotate(-34 110 92)"/>
      <ellipse cx="138" cy="94" rx="9" ry="15" transform="rotate(16 138 94)"/>
      <ellipse cx="118" cy="116" rx="9" ry="15" transform="rotate(-6 118 116)"/>
      <ellipse cx="158" cy="112" rx="8" ry="13" transform="rotate(32 158 112)"/>
      <ellipse cx="80" cy="126" rx="8" ry="13" transform="rotate(-30 80 126)"/>
      <circle cx="92" cy="148" r="6"/><circle cx="120" cy="156" r="6"/><circle cx="146" cy="146" r="6"/>
    </g>
    <g stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".85">
      <path d="M95 68v8M121 56v8M147 70v8M115 86v7M135 88v7M115 110v7M155 106v7"/>
    </g>
  </svg>`,
  'food-berries': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" aria-hidden="true">
    <path d="M56 52c38-22 84-14 112 10" stroke="#8A6B45" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M120 44c10-16 30-22 46-18-10 16-28 24-46 18Z" fill="#8FBF6B"/>
    <path d="M84 50c-10-12-26-16-38-10 8 12 24 18 38 10Z" fill="#A6CE7E"/>
    <path d="M150 60c8-10 20-14 30-10-6 10-18 16-30 10Z" fill="#9BC77A"/>
    <g fill="#D14A3B">
      <circle cx="92" cy="94" r="21"/><circle cx="130" cy="76" r="21"/><circle cx="168" cy="96" r="21"/>
      <circle cx="100" cy="130" r="21"/><circle cx="140" cy="140" r="21"/><circle cx="180" cy="134" r="17"/>
      <circle cx="64" cy="126" r="16"/>
    </g>
    <g fill="#E7786A">
      <circle cx="85" cy="87" r="6"/><circle cx="123" cy="69" r="6"/><circle cx="161" cy="89" r="6"/>
      <circle cx="93" cy="123" r="6"/><circle cx="133" cy="133" r="6"/>
    </g>
    <g fill="#3F2E22">
      <circle cx="92" cy="97" r="3.2"/><circle cx="130" cy="79" r="3.2"/><circle cx="168" cy="99" r="3.2"/>
      <circle cx="100" cy="133" r="3.2"/><circle cx="140" cy="143" r="3.2"/>
    </g>
  </svg>`,
  'food-fat': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" aria-hidden="true">
    <path d="M114 20c8 12 12 16 12 26" stroke="#B9A98C" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="126" cy="50" r="9" fill="none" stroke="#B9A98C" stroke-width="6"/>
    <rect x="70" y="62" width="100" height="112" rx="18" fill="#F7EDD3" stroke="#D8C49A" stroke-width="3.5"/>
    <path d="M70 86h100" stroke="#E7D6AE" stroke-width="4"/>
    <rect x="78" y="96" width="84" height="62" rx="12" fill="#FBF4E3"/>
    <g fill="#C9AE78"><circle cx="100" cy="122" r="5"/><circle cx="140" cy="134" r="5"/><circle cx="120" cy="146" r="5"/></g>
  </svg>`,
};

