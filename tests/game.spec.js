// Общие тесты: старт, сборка, настройки, навигация, финал.
const { test, expect } = require('@playwright/test');
const { openApp, gotoLevel, clearPlays, wasVoiced } = require('./helpers');

test.describe('Стартовый экран', () => {
  test('показывает название, витрину птиц и разделы', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#screen-start h1')).toHaveText('Зимующие птицы');
    await expect(page.locator('#showcase .piccard')).toHaveCount(10);
    await expect(page.locator('#sections .section')).toHaveCount(10);
    await expect(page.locator('#start-all')).toContainText('ВСЕ 24 УРОВНЯ ПО ПОРЯДКУ');
  });

  test('кнопка «Все уровни» запускает уровни по порядку', async ({ page }) => {
    await openApp(page);
    await page.click('#start-all');
    await expect(page.locator('#screen-level')).toHaveClass(/is-active/);
    await expect(page.locator('#progress-text')).toHaveText('1 / 24');
    expect(await page.getAttribute('#scene', 'data-level')).toBe('same');
  });

  test('каждый раздел открывает свой первый уровень', async ({ page }) => {
    await openApp(page);
    const sections = await page.evaluate(() =>
      window.__CONTENT__.SECTIONS.map((s) => ({
        id: s.id,
        first: window.__CONTENT__.LEVELS.find((l) => l.section === s.id).id,
      }))
    );
    for (const section of sections) {
      await openApp(page);
      await page.click(`[data-section="${section.id}"]`);
      await page.waitForFunction(
        (id) => document.querySelector('#scene').dataset.level === id,
        section.first
      );
      expect(await page.getAttribute('#scene', 'data-level')).toBe(section.first);
    }
  });
});

test.describe('Метка сборки', () => {
  test('видна на старте и совпадает после перезагрузки', async ({ page }) => {
    await openApp(page);
    const label = page.locator('#build');
    await expect(label).toBeVisible();
    const before = (await label.textContent()).trim();
    expect(before).toMatch(/^v\d+ · \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$/);

    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
    const after = (await page.locator('#build').textContent()).trim();
    expect(after).toBe(before);

    const meta = await page.getAttribute('meta[name="build"]', 'content');
    expect(meta).toBe(before);
  });
});

test.describe('Настройки', () => {
  test('скорость речи 0.72 / 0.82 / 1.0 сохраняется', async ({ page }) => {
    await openApp(page);
    await page.click('#start-settings');
    await expect(page.locator('#settings')).toBeVisible();
    await page.click('#set-speed [data-rate="0.72"]');
    await page.click('#set-done');
    expect(await page.evaluate(() => window.__APP__.state.settings.rate)).toBe(0.72);

    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
    expect(await page.evaluate(() => window.__APP__.state.settings.rate)).toBe(0.72);
  });

  test('подписи выключаются и не мешают', async ({ page }) => {
    await openApp(page);
    await page.click('#start-settings');
    await page.click('[data-toggle="labels"]');
    await page.click('#set-done');
    await expect(page.locator('body')).toHaveClass(/no-labels/);
    await expect(page.locator('#showcase .lbl').first()).toBeHidden();
  });

  test('прыжок к уровню открывает нужный уровень', async ({ page }) => {
    await openApp(page);
    await page.click('#start-settings');
    await page.click('#set-jump [data-jump="3"]');
    await page.waitForFunction(() => document.querySelector('#scene').dataset.level === 'verbs');
    expect(await page.getAttribute('#scene', 'data-level')).toBe('verbs');
  });
});

test.describe('Навигация уровня', () => {
  test('«ДАЛЬШЕ» ведёт к следующему вопросу, «Назад» — к предыдущему', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => window.__APP__.startQueue([0, 1, 2]));
    await expect(page.locator('#progress-text')).toHaveText('1 / 3');
    await page.evaluate(() => window.__APP__.solveCurrent());
    await page.click('#btn-next');
    await expect(page.locator('#progress-text')).toHaveText('2 / 3');
    await page.click('#lv-back');
    await expect(page.locator('#progress-text')).toHaveText('1 / 3');
  });

  test('«Пропустить» сразу открывает следующее задание', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => window.__APP__.startQueue([0, 1]));
    await page.click('#btn-skip');
    await expect(page.locator('#progress-text')).toHaveText('2 / 2');
    await expect(page.locator('#scene')).toHaveAttribute('data-level', 'shadow');
  });

  test('«Пропустить» на последнем задании ведёт к финалу', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => window.__APP__.startQueue([0]));
    await page.click('#btn-skip');
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.screen.is-active')].some((el) => el.dataset.screen === 'final')
    );
    const active = await page.evaluate(() =>
      [...document.querySelectorAll('.screen.is-active')].map((el) => el.dataset.screen)
    );
    expect(active).toEqual(['final']);
  });

  test('последний уровень завершается финальным экраном со звёздами', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => window.__APP__.startQueue([0]));
    await page.evaluate(() => window.__APP__.solveCurrent());
    await expect(page.locator('#btn-next')).toContainText('ЗАВЕРШИТЬ');
    await page.click('#btn-next');
    await expect(page.locator('#screen-final')).toHaveClass(/is-active/);
    await expect(page.locator('#final-title')).toHaveText('Молодец!');
    await expect(page.locator('#final-stars svg')).toHaveCount(3);
    await expect(page.locator('#final-parade .piccard')).toHaveCount(10);
  });

  test('после финала «Ещё раз» запускает тот же набор заново', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => window.__APP__.startQueue([0, 1]));
    await page.evaluate(() => window.__APP__.skipLevel());
    await page.waitForFunction(() => document.querySelector('#scene').dataset.level === 'shadow');
    await page.evaluate(() => window.__APP__.skipLevel());
    await page.waitForFunction(() => document.querySelector('#screen-final').classList.contains('is-active'));
    await page.click('#final-again');
    await expect(page.locator('#progress-text')).toHaveText('1 / 2');
  });

  test('дом возвращает на старт', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => window.__APP__.startQueue([0]));
    await page.click('#lv-home');
    await expect(page.locator('#screen-start')).toHaveClass(/is-active/);
    await expect(page.locator('#build')).toBeVisible();
  });
});

test.describe('Нет прокрутки', () => {
  const sizes = [
    [1180, 820],
    [1024, 768],
    [1366, 768],
    [820, 1180],
    [390, 844],
  ];
  for (const [w, h] of sizes) {
    test(`нет прокрутки на всех экранах ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await openApp(page);
      const check = async (label) => {
        const sizesNow = await page.evaluate(() => ({
          sh: document.documentElement.scrollHeight,
          ch: document.documentElement.clientHeight,
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
          bsh: document.body.scrollHeight,
        }));
        expect(sizesNow.sh, `${label}: вертикальная прокрутка`).toBeLessThanOrEqual(sizesNow.ch);
        expect(sizesNow.sw, `${label}: горизонтальная прокрутка`).toBeLessThanOrEqual(sizesNow.cw);
        expect(sizesNow.bsh, `${label}: прокрутка body`).toBeLessThanOrEqual(sizesNow.ch);
      };
      await check('старт');
      for (let i = 0; i < 24; i++) {
        await page.evaluate((n) => window.__APP__.openLevel(n), i);
        await page.waitForTimeout(60);
        await check(`уровень ${i + 1}`);
      }
      await page.evaluate(() => window.__APP__.startQueue([0]));
      await page.evaluate(() => window.__APP__.solveCurrent());
      await page.click('#btn-next');
      await check('финал');
      await page.click('#final-sections');
      await check('старт после финала');
      await page.click('#start-settings');
      await check('настройки');
    });
  }
});

test.describe('Каждая карточка говорит', () => {
  test('у каждой озвучиваемой карточки есть текст или запись', async ({ page }) => {
    await openApp(page);
    const report = await page.evaluate(() => {
      const keys = Object.keys(window.__CONTENT__.BIRDS)
        .map((b) => `bird-${b}`)
        .concat(['food-seeds', 'food-berries', 'food-fat']);
      const levels = window.__APP__.levels;
      const wordKeys = new Set();
      levels.forEach((lv) => {
        (lv.wordOptions || []).forEach((w) => wordKeys.add(`word-${w}`));
        (lv.options || []).forEach((w) => {
          if (String(w).startsWith('w-')) wordKeys.add(`word-${w}`);
        });
        (lv.chips || []).forEach((c) => {
          if (String(c).startsWith('w-')) wordKeys.add(`word-${c}`);
        });
      });
      const all = keys.concat([...wordKeys]);
      return all
        .filter((k) => !(window.__ASSETS__.audio[k]))
        .filter((k) => !(window.__PHRASES__[k] || '').trim());
    });
    expect(report, `без звука и без текста: ${report.join(', ')}`).toEqual([]);
  });
});

test.describe('ПЕКС и образец', () => {
  test('карточки-действия крупные, по центру и озвучиваются', async ({ page }) => {
    await openApp(page);
    await page.click('#start-all');
    await page.waitForTimeout(300);

    const geo = await page.evaluate(() => {
      const host = document.querySelector('#pex');
      const r = host.getBoundingClientRect();
      const step = host.querySelector('.pex__step').getBoundingClientRect();
      return {
        centerOffset: Math.round((r.left + r.right) / 2 - innerWidth / 2),
        width: Math.round(step.width),
        height: Math.round(step.height),
        count: host.querySelectorAll('.pex__step').length,
        hasLabel: !!host.querySelector('.pex__cap').textContent.trim(),
      };
    });
    expect(Math.abs(geo.centerOffset), 'лента по центру').toBeLessThanOrEqual(2);
    expect(geo.width, 'карточка не мельче 74px').toBeGreaterThanOrEqual(74);
    expect(geo.height, 'карточка не мельче 60px').toBeGreaterThanOrEqual(60);
    expect(geo.hasLabel, 'у карточки есть подпись').toBe(true);
    expect(geo.count).toBeGreaterThanOrEqual(2);

    // нажатие озвучивает действие
    await clearPlays(page);
    await page.click('#pex .pex__step');
    await expect.poll(async () => await wasVoiced(page), {
      message: 'нажатие на пиктограмму должно озвучивать действие',
    }).toBe(true);
  });

  test('образец крупный сверху, ответы мельче и ниже', async ({ page }) => {
    await openApp(page);
    await gotoLevel(page, 0); // «Найди такую же птицу»
    const box = await page.evaluate(() => {
      const s = document.querySelector('#scene .sample .piccard').getBoundingClientRect();
      const a = document.querySelector('#scene .answersrow .piccard').getBoundingClientRect();
      return { sampleH: s.height, sampleTop: s.top, answerH: a.height, answerTop: a.top,
        sampleW: s.width, answerW: a.width };
    });
    expect(box.sampleTop, 'образец выше ответов').toBeLessThan(box.answerTop);
    expect(box.sampleH, 'образец заметно крупнее').toBeGreaterThan(box.answerH * 1.3);
    expect(box.sampleW, 'образец шире ответа').toBeGreaterThan(box.answerW * 0.5);
  });
});

test.describe('Вопросы уровней', () => {
  test('у каждого задания свой вопрос, без чужих подсказок', async ({ page }) => {
    await openApp(page);
    const rows = await page.evaluate(() =>
      window.__APP__.levels.map((lv) => ({ id: lv.id, q: lv.q }))
    );

    // один вопрос делят задания одного вида: счёт и «кто исчез»
    const groupOf = (q) => ({
      'q-clapcount': 'count',
      'q-vanish': 'vanish',
      'q-catch': 'catch',
      'q-homes-big': 'homes',
      'q-homes-small': 'homes',
    }[q] || q);
    const seen = new Map();
    rows.forEach((r) => {
      const g = groupOf(r.q);
      if (!seen.has(g)) seen.set(g, []);
      seen.get(g).push(r.id);
    });

    expect(seen.get('count')).toEqual(['count-2', 'count-3', 'count-4', 'count-5']);
    expect(seen.get('vanish')).toEqual(['vanish-1', 'vanish-2']);
    expect(seen.get('catch')).toEqual(['catch-1', 'catch-2']);
    expect(seen.get('homes')).toEqual(['homes-big', 'homes-small']);

    // остальные задания не переиспользуют чужой вопрос
    const others = rows
      .filter((r) => groupOf(r.q) === r.q)
      .map((r) => r.q);
    expect(new Set(others).size, 'у разных заданий разные ключи вопросов').toBe(others.length);

    // «Кто долбит дерево?» не должен читать вопрос про жёлтую грудку
    const index = await page.evaluate(
      () => window.__APP__.levels.findIndex((l) => l.id === 'verbs')
    );
    await page.evaluate((i) => window.__APP__.openLevel(i), index);
    await page.waitForTimeout(200);
    const question = (await page.textContent('#question')).trim();
    expect(question).toContain('долбит дерево');
    expect(question).not.toContain('жёлтая');
  });
});
