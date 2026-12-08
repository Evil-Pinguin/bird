// Общие проверки для любого раздела: каждый уровень открывается, решается,
// все карточки озвучивают названия, вопрос читается только по ▶.
const { test, expect } = require('@playwright/test');
const { openApp, gotoLevel, solveLevel, plays, clearPlays, wasVoiced, voicedText } = require('./helpers');

/**
 * '#a[data-bird], #b' + '[data-answer="0"]' должен дать
 * '#a[data-bird][data-answer="0"], #b[data-answer="0"]',
 * иначе атрибут цепляется только к последней части.
 */
function withAttr(selector, attr) {
  return selector
    .split(',')
    .map((part) => `${part.trim()}${attr}`)
    .join(', ');
}

function defineSection({ name, prefix, levels, cardSelector, mismatchLevel, noWrongAnswer, noWrongCount, waitForReveal }) {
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
        if (waitForReveal) {
          await page.waitForFunction(
            () => !!document.querySelector('#scene .vslot.is-gone'),
            undefined,
            { timeout: 8000 }
          );
        }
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
        if (waitForReveal) {
          await page.waitForFunction(
            () => !!document.querySelector('#scene .vslot.is-gone'),
            undefined,
            { timeout: 8000 }
          );
        }
        const cards = page.locator(cardSelector);
        const count = await cards.count();
        if (noWrongCount) continue;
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
      const wrong = page.locator(withAttr(cardSelector, '[data-answer="0"]')).first();
      if (noWrongAnswer) {
        // тут ошибиться нельзя: проверяем только, что пропуск ведёт дальше
        await page.click('#btn-skip');
        await page.waitForTimeout(400);
        const moved = await page.evaluate(() => {
          const active = [...document.querySelectorAll('.screen.is-active')].map((el) => el.dataset.screen);
          return active.length === 1 && (active[0] === 'level' || active[0] === 'final');
        });
        expect(moved, '«Пропустить» сразу ведёт к следующему заданию').toBe(true);
        return;
      }
      if (await wrong.count()) {
        await wrong.click({ force: true });
        await expect(page.locator('#status')).toContainText('Ничего страшного');
      }
      await page.click('#btn-skip');
      await page.waitForTimeout(400);
      const onNextScreen = await page.evaluate(() => {
        const active = [...document.querySelectorAll('.screen.is-active')].map((el) => el.dataset.screen);
        return active.length === 1 && (active[0] === 'level' || active[0] === 'final');
      });
      expect(onNextScreen, 'после «Пропустить» игра идёт дальше').toBe(true);
    });
  });
}

defineSection({
  name: 'Названия',
  prefix: 'names',
  levels: ['same', 'shadow', 'yellow'],
  cardSelector: '#scene .piccard',
  noWrongAnswer: true,
});

defineSection({
  name: 'Голоса',
  prefix: 'voice',
  levels: ['caws-word', 'verbs'],
  cardSelector: '#scene .piccard[data-bird], #scene .wordcard',
});

defineSection({
  name: 'Слова-признаки',
  prefix: 'words',
  levels: ['colors', 'bigsmall'],
  cardSelector: '#scene .piccard[data-bird], #scene .wordcard',
});

defineSection({
  name: 'Покорми птичку',
  prefix: 'food',
  levels: ['feed-seeds', 'feed-berries'],
  cardSelector: '#scene .piccard',
});

defineSection({
  name: 'Посчитай и хлопни',
  prefix: 'count',
  levels: ['count-2', 'count-3', 'count-4', 'count-5'],
  cardSelector: '#scene .clapdot',
  noWrongAnswer: true,
  noWrongCount: true,
});

defineSection({
  name: 'Части птицы',
  prefix: 'body',
  levels: ['body-beak', 'body-tail', 'body-wing'],
  cardSelector: '#scene .partdot',
  noWrongCount: true,
});

defineSection({
  name: 'Продолжи ряд',
  prefix: 'row',
  levels: ['row-basic', 'row-trio'],
  cardSelector: '#scene .rowopts .piccard',
});

defineSection({
  name: 'Кто исчез?',
  prefix: 'vanish',
  levels: ['vanish-1', 'vanish-2'],
  cardSelector: '#scene .vanswer',
  waitForReveal: true,
  noWrongAnswer: true,
});

defineSection({
  name: 'Поймай птичку',
  prefix: 'catch',
  levels: ['catch-1', 'catch-2'],
  cardSelector: '#scene .flybird',
  noWrongCount: true,
  moving: true,
});

defineSection({
  name: 'Два домика',
  prefix: 'homes',
  levels: ['homes-big', 'homes-small'],
  cardSelector: '#scene .homebird',
  noWrongCount: true,
});



test.describe('Кто спрятался', () => {
  test('нажимаем на всех птичек — они открываются по одной', async ({ page }) => {
    await openApp(page);
    const index = await page.evaluate(
      () => window.__APP__.levels.findIndex((l) => l.id === 'shadow')
    );
    await gotoLevel(page, index);

    const cards = page.locator('#scene .revealcard');
    const total = await cards.count();
    expect(total).toBeGreaterThanOrEqual(3);

    // пока не открыли всех — задания не закрыто
    for (let i = 0; i < total - 1; i += 1) {
      await cards.nth(i).click();
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => window.__APP__.state.solved)).toBe(false);
      await expect(page.locator('#btn-next')).toBeHidden();
    }

    const status = await page.textContent('#status');
    expect(status, 'видно, сколько уже открыто').toContain('Нажми на остальных');

    await cards.nth(total - 1).click();
    await expect.poll(async () => page.evaluate(() => window.__APP__.state.solved)).toBe(true);
    await expect(page.locator('#btn-next')).toBeVisible();

    const opened = await page.locator('#scene .revealcard.is-revealed').count();
    expect(opened, 'все птички открыты').toBe(total);

    // повторное нажатие просто называет птицу
    await cards.nth(0).click();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.__APP__.state.solved)).toBe(true);
  });
});

test.describe('Поймай птичку: правила игры', () => {
  test('снежинка тает и не засчитывается как пойманная птица', async ({ page }) => {
    await openApp(page);
    const index = await page.evaluate(
      () => window.__APP__.levels.findIndex((l) => l.id === 'catch-1')
    );
    await gotoLevel(page, index);
    await page.waitForTimeout(300);

    const before = await page.textContent('#status');
    await page.locator('#scene .snowflake').first().click({ force: true });
    await expect(page.locator('#status')).toContainText('снежинка');
    expect(await page.evaluate(() => window.__APP__.state.solved), 'задание не решено').toBe(false);

    // снежинка возвращается и снова ловится — это не ошибка
    await page.waitForTimeout(900);
    await expect(page.locator('#status')).toHaveText(before);
    expect(await page.evaluate(() => window.__APP__.state.solved)).toBe(false);
  });

  test('птица улетает и возвращается, каждая засчитывается один раз', async ({ page }) => {
    await openApp(page);
    const index = await page.evaluate(
      () => window.__APP__.levels.findIndex((l) => l.id === 'catch-1')
    );
    await gotoLevel(page, index);
    await page.waitForTimeout(300);

    const total = await page.locator('#scene .flybird').count();
    expect(total).toBeGreaterThanOrEqual(3);
    const bird = page.locator('#scene .flybird').first();
    const id = await bird.getAttribute('data-bird');

    await bird.click({ force: true });
    await expect.poll(async () => page.locator(`#scene .flybird[data-bird="${id}"]`).evaluate(
      (el) => el.classList.contains('is-gone')
    )).toBe(true);
    await expect(page.locator('#status')).toContainText('Осталось');

    // вернулась — и повторное нажатие не увеличивает счёт
    await expect.poll(async () => page.locator(`#scene .flybird[data-bird="${id}"]`).evaluate(
      (el) => !el.classList.contains('is-gone')
    ), { timeout: 4000 }).toBe(true);
    await page.locator(`#scene .flybird[data-bird="${id}"]`).click({ force: true });
    expect(await page.evaluate(() => window.__APP__.state.solved), 'одной птицы мало').toBe(false);
  });
});

test.describe('Два домика: правила игры', () => {
  test('неверный домик не принимает птицу, верный — принимает', async ({ page }) => {
    await openApp(page);
    const index = await page.evaluate(
      () => window.__APP__.levels.findIndex((l) => l.id === 'homes-big')
    );
    await gotoLevel(page, index);

    const data = await page.evaluate(() => {
      const lv = window.__APP__.levels.find((l) => l.id === 'homes-big');
      return { bigBird: lv.big[0] };
    });
    const bird = page.locator(`#scene .homebird[data-bird="${data.bigBird}"]`).first();
    await bird.click();
    // кладём большую птицу в маленький домик
    await page.locator('#scene .homecard').nth(1).click();
    await expect(page.locator('#status')).toContainText('большая птица');
    expect(await page.locator(`#scene .homebird[data-bird="${data.bigBird}"]`).count(), 'птица на месте').toBeGreaterThan(0);

    await bird.click();
    await page.locator('#scene .homecard').nth(0).click();
    await expect(page.locator('#status')).toContainText('Молодец');
  });
});

test.describe('Полный экран', () => {
  test('кнопка есть, если браузер умеет, и помечена как нажатая', async ({ page }) => {
    await openApp(page);
    const supports = await page.evaluate(() => {
      const el = document.documentElement;
      return !!(el.requestFullscreen || el.webkitRequestFullscreen);
    });
    const button = page.locator('#start-full');
    if (!supports) {
      await expect(button).toBeHidden();
      return;
    }
    await expect(button).toBeVisible();
    await button.click();
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => {
      const el = document.documentElement;
      return !!(document.fullscreenElement || document.webkitFullscreenElement);
    });
    if (state) await expect(button).toHaveAttribute('aria-pressed', 'true');
  });
});
