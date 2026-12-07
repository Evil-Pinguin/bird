// Скриншот-тур по всем уровням: layouts + ошибки консоли.
// node tests/tools/tour.mjs [width] [height] [outdir]
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const W = Number(process.argv[2] || 1180);
const H = Number(process.argv[3] || 820);
const OUT = process.argv[4] || '/tmp/tour';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/tmp/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/00-start.png` });

const total = await page.evaluate(() => window.__APP__.levels.length);
for (let i = 0; i < total; i++) {
  await page.evaluate((n) => window.__APP__.openLevel(n), i);
  await page.waitForTimeout(260);
  const info = await page.evaluate(() => {
    const d = document.documentElement;
    return {
      lv: document.querySelector('#scene').dataset.level,
      type: document.querySelector('#scene').dataset.type,
      overflow: d.scrollHeight - d.clientHeight,
    };
  });
  await page.screenshot({ path: `${OUT}/${String(i + 1).padStart(2, '0')}-${info.lv}-${W}x${H}.png` });
  console.log(`${String(i + 1).padStart(2, '0')} ${info.lv} (${info.type}) overflow=${info.overflow}`);
}
console.log('ERRORS:', errors.length ? errors.slice(0, 10) : 'none');
await browser.close();
