import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`the ${lang} Sci-Fi Gun overview opens five renders and three playable chapters`, async ({page, isMobile}) => {
    const open = target => isMobile ? target.tap() : target.click();
    await page.goto(lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh');
    const card = page.locator('#archive-procedural');
    await open(card.locator('[data-choice="1"]'));
    await expect(card.locator('.archive-open')).toHaveAttribute('href', /hdaFrame=72#hda-comparison/);
    await open(card.getByRole('heading').getByRole('link'));
    await expect(page.locator('h1')).toHaveText('Sci-Fi Gun');
    const strip = page.locator('.model-look-strip');
    const choices = page.locator('.model-look-picks button');
    await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(choices).toHaveCount(5);
    for (const i of [1, 3, 4, 2]) {
      await open(choices.nth(i));
      await expect(choices.nth(i)).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => strip.evaluate(e => Math.round(e.scrollLeft / e.clientWidth))).toBe(i);
      await expect(strip.locator('img').nth(i)).toHaveJSProperty('naturalWidth',1600);
    }
    await open(page.locator('[data-language]'));
    await expect(choices.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => strip.evaluate(e => Math.round(e.scrollLeft / e.clientWidth))).toBe(2);
    const film = page.locator('#full-film');
    const video = film.locator('video');
    const originalPlayer = await video.elementHandle();
    await open(page.locator('.model-watch'));
    await expect(page).toHaveURL(url => url.hash === '#full-film');
    const chapters = film.locator('[data-time]');
    await expect.poll(() => video.evaluate(v => v.duration)).toBeGreaterThan(81);
    for (const seconds of [29, 40, 0]) {
      const selected = film.locator(`[data-time="${seconds}"]`);
      await open(selected);
      await expect(selected).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => video.evaluate((v, start) => !v.paused && !v.seeking && v.currentTime > start && v.currentTime < start + 5, seconds)).toBe(true);
    }
    expect(await originalPlayer.evaluate(el => el.isConnected)).toBe(true);
    await expect(choices.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await video.evaluate(v => { v.pause(); v.currentTime = 33.25; });
    await expect(chapters.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await open(page.locator('[data-language]'));
    await expect.poll(() => video.evaluate(v => v.paused && !v.seeking && Math.abs(v.currentTime - 33.25) < 0.1)).toBe(true);
    await expect(chapters.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await open(chapters.nth(2));
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime > 40.2)).toBe(true);
    await open(page.locator('[data-language]'));
    await expect.poll(() => video.evaluate(v => !v.paused && !v.seeking && v.currentTime > 40.2)).toBe(true);
    await expect(chapters.nth(2)).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
