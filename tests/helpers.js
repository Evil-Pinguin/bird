// Общие помощники для тестов.
const { expect } = require('@playwright/test');

/**
 * Открыть игру и дождаться готовности.
 * localStorage не чистим: он живёт в контексте страницы, и все аудио
 * перехватываются до его создания в openApp.
 */
async function openApp(page) {
  await page.addInitScript(() => {
    window.__plays = [];
    window.__spoken = [];
    window.__lastRate = null;
    const originalPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function patchedPlay(...args) {
      try {
        window.__plays.push(String(this.currentSrc || this.src || ''));
        window.__lastRate = this.playbackRate;
      } catch (e) { /* ок */ }
      return originalPlay.apply(this, args);
    };
    // Системный голос (fallback для фраз без записанного клипа)
    const start = SpeechSynthesis.prototype.speak;
    SpeechSynthesis.prototype.speak = function patchedSpeak(utterance) {
      try {
        window.__spoken.push(String(utterance && utterance.text ? utterance.text : ''));
      } catch (e) { /* ок */ }
      return start.apply(this, arguments);
    };
  });
  await page.goto('/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
}

/** Открыть уровень по номеру (0..21). */
async function gotoLevel(page, index) {
  await page.evaluate((n) => window.__APP__.openLevel(n), index);
  await page.waitForFunction(
    (n) => document.querySelector('#scene').dataset.level === window.__APP__.levels[n].id,
    index
  );
}

/** Решить текущий уровень и дождаться кнопки «ДАЛЬШЕ». */
async function solveLevel(page) {
  await page.evaluate(() => window.__APP__.solveCurrent());
  await page.waitForTimeout(120);
  await expect(page.locator('#btn-next')).toBeVisible({ timeout: 5000 });
}

async function plays(page) {
  return page.evaluate(() => (window.__plays || []).slice());
}

async function clearPlays(page) {
  await page.evaluate(() => { window.__plays = []; window.__spoken = []; window.__lastRate = null; });
}

/** Всё озвученное: и записанные клипы, и системный голос. */
async function voicedText(page) {
  return page.evaluate(() => (window.__spoken || []).slice());
}

/** Озвучено ли хоть что-то с прошлой очистки. */
async function wasVoiced(page) {
  return page.evaluate(() => (window.__plays || []).length > 0 || (window.__spoken || []).length > 0);
}

async function isPlaying(page) {
  return page.evaluate(() => window.__APP__.state.isPlaying);
}

async function birdName(page, id) {
  return page.evaluate((birdId) => window.__CONTENT__.BIRDS[birdId].name, id);
}

async function levelCount(page) {
  return page.evaluate(() => window.__APP__.levels.length);
}

module.exports = {
  openApp,
  gotoLevel,
  solveLevel,
  plays,
  clearPlays,
  voicedText,
  wasVoiced,
  isPlaying,
  birdName,
  levelCount,
};
