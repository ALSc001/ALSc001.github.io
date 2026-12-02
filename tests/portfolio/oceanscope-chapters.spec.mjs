import { expect, test } from '@playwright/test';

for (const lang of ['zh', 'en']) {
  const slug = lang === 'zh' ? 'oceanscope' : 'oceanscope-en';
  const url = `/projects/${slug}.html?lang=${lang}&mode=samples&sample=1001`;

  test(`OceanScope plays its localized film and seeks to the measured crest in ${lang}`, async ({ page }) => {
    await page.goto(url + '#ocean-workflow', { waitUntil: 'domcontentloaded' });
    const film = page.locator('#ocean-workflow');
    const video = film.locator('video');
    await expect(film.locator('[data-ocean-film-directory], .os-directory')).toHaveCount(0);
    const clip = lang === 'zh' ? 'tool-demo-zh.mp4' : 'tool-demo.mp4';
    await expect.poll(() => video.evaluate(v => v.currentSrc.split('/').pop())).toBe(clip);
    await expect.poll(() => video.evaluate(v => v.duration)).toBeCloseTo(93.7, 1);
    await film.locator('[data-time="21"]').click();
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeCloseTo(21, 0);
    await video.evaluate(v => { v.currentTime = 57; });
    await expect(film.locator('[data-time="57"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(film.locator('.chapter-note:visible')).toContainText('33.26');
    await video.evaluate(v => { v.muted = true; return v.play(); });
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(57.2);
    await video.evaluate(v => v.pause());
  });

  test(`OceanScope map drives the case and the original workspace in ${lang}`, async ({ page, isMobile }) => {
    await page.goto(url + '#ocean-flow', { waitUntil: 'domcontentloaded' });
    const flow = page.locator('ocean-case-flow');
    const rail = flow.locator('.os-map-rail');
    const toggle = rail.locator('.os-map-toggle');
    const pane = flow.locator('.os-node-demo');
    const native = flow.locator('[data-native-panel]');
    const node = id => rail.locator(`.react-flow__node[data-id="${id}"]`);
    async function choose(id, hash) {
      if (isMobile && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
      await node(id).click();
      await expect(pane.locator('[data-current]')).toHaveAttribute('data-current', id);
      await expect(native.locator('header a')).toHaveAttribute('href', new RegExp('#' + hash + '$'));
      if (isMobile) {
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(pane).toBeFocused();
      } else {
        await expect(node(id).locator('.os-node')).toHaveClass(/is-active/);
      }
    }
    await expect(flow.locator('.os-time')).toContainText('F1001');
    if (isMobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await choose('4', 'analysis-height');
    await expect(flow.locator('.os-time')).toContainText('F1001');

    if (isMobile) {
      await pane.locator('.os-tabs button').last().click();
      await expect(native).toBeFocused();
      await pane.locator('.os-back-map').click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    } else {
      expect((await rail.boundingBox()).x).toBeLessThan((await pane.boundingBox()).x);
      const position = await rail.evaluate(el => {
        const top = Number.parseFloat(getComputedStyle(el).top);
        window.scrollBy({ top: el.getBoundingClientRect().top - top + 95, behavior: 'instant' });
        return top;
      });
      await expect.poll(() => rail.evaluate(el => Math.round(el.getBoundingClientRect().top))).toBeCloseTo(position, 0);
    }
    await choose('slice', 'analysis-slices');
    await pane.locator('[data-return]').click();
    await expect(pane.locator('[data-current]')).toHaveAttribute('data-current', '4');
    await choose('6', 'restore-analysis');
    const download = page.waitForEvent('download');
    await pane.locator('[data-export="json"]').click();
    expect((await download).suggestedFilename()).toContain('F1001');
    await choose('7', 'restore-analysis');
    await pane.getByRole('button', { name: lang === 'zh' ? '恢复上次导出' : 'Restore last export' }).click();
    await expect(pane.getByRole('status')).toContainText('F1001');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
