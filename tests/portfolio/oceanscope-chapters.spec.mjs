import { expect, test } from '@playwright/test';

for (const lang of ['zh', 'en']) {
  test(`OceanScope chapters preserve the film and case state in ${lang}`, async ({ page, isMobile }) => {
    const slug = lang === 'zh' ? 'oceanscope' : 'oceanscope-en';
    await page.goto(`/projects/${slug}.html?lang=${lang}&mode=samples&sample=1001#ocean-flow`);
    const flow = page.locator('ocean-case-flow');
    const film = page.locator('#ocean-workflow');
    async function choose(section, n) {
      const directory = section.locator('.os-directory');
      if (isMobile) await directory.locator('.os-directory-toggle').click();
      await directory.locator('.os-directory-list > button').nth(n).click();
    }
    await expect(flow.locator('.os-time')).toContainText('F1001');
    await choose(flow, 2);
    await expect(flow.locator('.os-inspect')).toHaveAttribute('data-current', '4');
    await expect(flow.locator('.os-time')).toContainText('F1001');
    await choose(film, 1);
    const video = film.locator('video');
    const file = lang === 'zh' ? 'tool-demo-zh.mp4' : 'tool-demo.mp4';
    await expect.poll(() => video.evaluate(v => v.currentSrc.split('/').pop())).toBe(file);
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeCloseTo(21, 0);
    expect(await video.evaluate(v => v.paused)).toBe(true);
    await video.evaluate(v => { v.currentTime = 57; });
    await expect(film.locator('.os-directory-list > button').nth(2)).toHaveAttribute('aria-current', 'step');
    await expect(film.locator('.chapter-note:visible')).toContainText('33.26');
    await video.evaluate(v => { v.muted = true; return v.play(); });
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(57.2);
    await video.evaluate(v => v.pause());
    await choose(flow, 3);
    await expect(flow.locator('.os-inspect')).toHaveAttribute('data-current', '6');
    if (isMobile) {
      await expect(flow.locator('.os-directory-list')).toBeHidden();
      await flow.locator('.os-directory-toggle').click();
    }
    await flow.locator('.os-full-map summary').click();
    await expect(flow.locator('.os-full-map .os-graph')).toBeVisible();
  });
}
