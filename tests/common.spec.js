// Общие проверки для любого раздела: каждый уровень открывается, решается,
// все карточки озвучивают названия, вопрос читается только по ▶.
const { test, expect } = require('@playwright/test');
const { openApp, gotoLevel, solveLevel, plays, clearPlays, wasVoiced, voicedText } = require('./helpers');

function defineSection({ name, prefix, levels, cardSelector, mismatchLevel }) {
  test.describe(`Раздел: ${name}`, () => {
    test.beforeEach(async ({ page }) => {
      await openApp(page);
    });

    test('все уровни раздела открываются и решаются', async ({ page }) => {
      for (const levelId of levels) {
        const index = await page.evaluate(
          (id) => window.__APP__.levels.findIndex((l) => l.id === id),
          levelId
        );
        expect(index, `уровень ${levelId} есть в данных`).toBeGreaterThanOrEqual(0);

        await gotoLevel(page, index);
        const shown = await page.getAttribute('#scene', 'data-level');
        expect(shown, `открылся ${levelId}`).toBe(levelId);

        await expect(page.locator('#btn-next')).toBeHidden();
        await solveLevel(page);
        await expect(page.locator('#btn-next')).toBeVisible();
      }
    });

    test('каждая картинка озвучивает своё название', async ({ page }) => {
      for (const levelId of levels) {
        const index = await page.evaluate(
          (id) => window.__APP__.levels.findIndex((l) => l.id === id),
          levelId
        );
        await gotoLevel(page, index);
        const cards = page.locator(cardSelector);
        const count = await cards.count();
        for (let i = 0; i < count; i += 1) {
          const card = cards.nth(i);
          if (await card.getAttribute('data-sample')) continue;
          await clearPlays(page);
          await card.click({ force: true });
          await expect
            .poll(async () => await wasVoiced(page), {
              message: `${levelId}: карточка ${i} должна озвучиться`,
            })
            .toBe(true);
        }
      }
    });

    test('вопрос читается кнопкой ▶ и не читается сам', async ({ page }) => {
      const firstIndex = await page.evaluate(
        (id) => window.__APP__.levels.findIndex((l) => l.id === id),
        levels[0]
      );
      await clearPlays(page);
      await gotoLevel(page, firstIndex);
      await page.waitForTimeout(300);
      expect(await wasVoiced(page), 'при открытии уровня тишина').toBe(false);

      await clearPlays(page);
      await page.click('#btn-play');
      // Вопрос озвучивается либо записанным клипом, либо системным голосом
      await expect.poll(async () => await wasVoiced(page), {
        message: 'кнопка ▶ должна прочитать вопрос',
      }).toBe(true);
    });

    test('ошибка не блокирует прогресс, «Пропустить» работает', async ({ page }) => {
      // Расскажи: ошибку проверяем на «Соедини» — в «Собери предложение»
      // неверный порядок спокойно сбрасывается, а не блокирует.
      const firstIndex = await page.evaluate(
        (id) => window.__APP__.levels.findIndex((l) => l.id === id),
        mismatchLevel || levels[0]
      );
      await gotoLevel(page, firstIndex);
      const wrong = page.locator(`${cardSelector}[data-answer="0"]`).first();
      if (await wrong.count()) {
        await wrong.click({ force: true });
        await expect(page.locator('#status')).toContainText('Ничего страшного');
      }
      await page.click('#btn-skip');
      await expect(page.locator('#btn-next')).toBeVisible();
      await page.click('#btn-next');
      const onNextScreen = await page.evaluate(() => {
        const active = [...document.querySelectorAll('.screen.is-active')].map((el) => el.dataset.screen);
        return active.length === 1 && (active[0] === 'level' || active[0] === 'final');
      });
      expect(onNextScreen, 'после «Пропустить» и «ДАЛЬШЕ» игра идёт дальше').toBe(true);
    });
  });
}

defineSection({
  name: 'Названия',
  prefix: 'names',
  levels: ['same', 'shadow', 'migr', 'yellow'],
  cardSelector: '#scene .piccard',
});

defineSection({
  name: 'Голоса',
  prefix: 'voice',
  levels: ['voices', 'caws-word', 'verbs'],
  cardSelector: '#scene .piccard[data-bird], #scene .wordcard',
});

defineSection({
  name: 'Слова-признаки',
  prefix: 'words',
  levels: ['lask', 'colors', 'bigsmall'],
  cardSelector: '#scene .piccard[data-bird], #scene .wordcard',
});

defineSection({
  name: 'Покорми птичку',
  prefix: 'food',
  levels: ['feed-seeds', 'feed-berries', 'feed-fat'],
  cardSelector: '#scene .piccard',
});

defineSection({
  name: 'Посчитай',
  prefix: 'count',
  levels: ['count-2', 'count-3', 'count-4', 'count-5'],
  cardSelector: '#scene .numopt',
});

defineSection({
  name: 'Расскажи',
  prefix: 'story',
  levels: ['story-tit', 'story-match'],
  mismatchLevel: 'story-match',
  cardSelector: '#scene .chip, #scene .matchcol .piccard',
});

defineSection({
  name: 'Сделай сам',
  prefix: 'do',
  levels: ['clap-2', 'clap-3', 'clap-5'],
  cardSelector: '#scene .clapbird',
});

test.describe('Уровень-тень', () => {
  test('подпись спрятана, ошибка не раскрывает ответ', async ({ page }) => {
    await openApp(page);
    const index = await page.evaluate(
      () => window.__APP__.levels.findIndex((l) => l.id === 'shadow')
    );
    await gotoLevel(page, index);

    const secret = await page.evaluate(() => {
      const card = document.querySelector('#scene .piccard[data-bird]');
      const lbl = card.querySelector('.lbl');
      return { text: lbl.textContent.trim(), opacity: getComputedStyle(lbl).opacity };
    });
    expect(secret.text.length, 'подпись есть в разметке для озвучки').toBeGreaterThan(2);
    expect(Number(secret.opacity), 'но она не видна').toBe(0);

    const wrong = page.locator('#scene .piccard[data-answer="0"]').first();
    await wrong.click({ force: true });
    await expect(page.locator('#status')).toContainText('Ничего страшного');
    const stillHidden = await page.evaluate(() => {
      const lbls = [...document.querySelectorAll('#scene .piccard .lbl')];
      return lbls.every((l) => Number(getComputedStyle(l).opacity) === 0);
    });
    expect(stillHidden, 'после ошибки ответ всё ещё скрыт').toBe(true);
  });
});
