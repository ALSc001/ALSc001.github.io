import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`the ${lang} Free Guy card opens the full shot, chapters and the original card on return`, async ({page, isMobile}) => {
    const open = locator => isMobile ? locator.tap() : locator.click();
    await page.goto((lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh') + '#archive-rbd');
    const card = page.locator('#archive-rbd');
    const link = card.locator('.archive-film-link');
    await expect(link).toContainText('1:02');
    await open(link);

    const full = page.locator('#full-film .wall-master video');
    await expect.poll(() => full.evaluate(v => v.duration)).toBeGreaterThan(62);
    await full.evaluate(async v => { v.muted = true; await v.play(); });
    await expect.poll(() => full.evaluate(v => !v.paused && v.currentTime > 0.15)).toBe(true);
    await open(page.locator('.wall-quick summary'));
    const film = page.locator('#full-film .wall-film'), video = film.locator('video');
    await expect(film).toHaveAttribute('data-view', isMobile ? 'left' : 'pair');
    const original = await video.elementHandle();
    await video.evaluate(async v => { v.muted = true; v.playbackRate = 0.5; await v.play(); });
    await open(film.locator('[data-wall-view="right"]'));
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime > 0)).toBe(true);
    await expect(full).toHaveJSProperty('paused', true);
    await video.evaluate(v => { v.pause(); v.currentTime = 1.25; });
    await expect.poll(() => video.evaluate(v => !v.seeking && v.readyState >= 2)).toBe(true);
    for (const view of ['pair', 'left', 'right']) {
      await open(film.locator(`[data-wall-view="${view}"]`));
      await expect(film.locator('[aria-pressed="true"]')).toHaveAttribute('data-wall-view', view);
      expect(await video.evaluate((v, before) => v === before, original)).toBe(true);
      expect(await video.evaluate(v => v.currentTime)).toBeCloseTo(1.25, 3);
      const box = await video.boundingBox();
      expect(box.width / box.height).toBeCloseTo((view === 'pair' ? 2560 : 1280) / 544, 1);
    }
    await open(page.locator('[data-language]'));
    await expect(film).toHaveAttribute('data-view', 'right');
    await expect.poll(() => video.evaluate(v => v.paused && !v.seeking && Math.floor(v.currentTime * 24))).toBe(30);

    const toc = page.locator('.paper-toc'), toggle = toc.locator('button');
    async function chapter(id) {
      if (isMobile) await open(toggle);
      const entry = toc.locator(`a[href="#${id}"]`);
      await open(entry);
      await expect(entry).toHaveAttribute('aria-current', 'location');
      await expect(page.locator('#' + id)).toBeInViewport();
      if (isMobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    }
    await chapter('plate-cleanup');
    await chapter('post-breakdown');
    const station = page.locator('#post-breakdown');
    const clips = station.locator('[data-wall-clip]');
    await expect(clips).toHaveCount(9);
    await open(clips.nth(7));
    const excerpt = station.locator('video');
    await expect(excerpt).toHaveAttribute('src', /\/crack\.mp4$/);
    await expect.poll(() => excerpt.evaluate(v => !v.paused && v.currentTime > 0.1)).toBe(true);
    await excerpt.evaluate(v => { v.pause(); v.currentTime = 1; });
    await open(page.locator('[data-language]'));
    await expect(clips.nth(7)).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => excerpt.evaluate(v => v.paused && !v.seeking && v.readyState >= 2 && Math.floor(v.currentTime * 24))).toBe(24);
    await chapter('breakdown');
    const desk = page.locator('#breakdown');
    const next = desk.locator('[data-fx-step="1"]');
    for (const step of await desk.locator('[data-fx-step]').all()) {
      const box = await step.boundingBox();
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
    await chapter('environment-projection');
    const stills = page.locator('.wall-sequence a');
    await expect(stills).toHaveCount(3);
    await open(stills.nth(1));
    await expect(page).toHaveURL(url => url.hash === '#breakdown' && url.searchParams.get('shotFrame') === '25');
    await expect(desk.locator('[data-fx-film]')).toHaveAttribute('data-panel', 'left');
    const decoded = () => desk.locator('video').evaluate(v => v.paused && !v.seeking && v.readyState >= 2 && Math.floor(v.currentTime * 24) + 1);
    await expect.poll(decoded).toBe(25);
    await open(next);
    await expect.poll(decoded).toBe(26);
    await expect(page.locator('.back-wall')).toHaveAttribute('href', /#archive-rbd$/);
    await open(desk.locator('[data-wall-return]'));
    await expect(page).toHaveURL(url => url.hash === '#archive-rbd');
    await expect(card.getByRole('heading')).toBeInViewport();
  });
}
