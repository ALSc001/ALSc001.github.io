import { test, expect } from '@playwright/test';

const papers = [
  ['ocean-reconstruction', 'wr-pane-0'],
  ['inverse-waves', 'inverse-replay'],
  ['gaussian-media', 'gaussian-conclusions'],
];

for (const lang of ['en', 'zh']) {
  for (const [slug, target] of papers) {
    test(`${slug} opens its results from the ${lang} introduction`, async ({ page, isMobile }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`/projects/${slug}.html?lang=${lang}`);
      const jump = page.locator('.research-head .paper-results-link');
      await expect(jump).toHaveAccessibleName(lang === 'en' ? 'View results' : '直接看结果');
      await expect(jump).toBeInViewport();
      await jump.click();
      await expect(page).toHaveURL(url => url.hash === '#'+target);
      const result = page.locator('#'+target);
      await expect(result).toBeVisible();
      const top = () => result.evaluate(el => {
        const header = document.querySelector('.folio-mast').getBoundingClientRect().bottom;
        const menu = document.querySelector('.paper-toc-toggle').getBoundingClientRect().height;
        return Math.round(el.getBoundingClientRect().top - header - menu);
      });
      await expect.poll(top).toBeGreaterThanOrEqual(-2);
      await expect.poll(top).toBeLessThan(100);
      if (slug === 'ocean-reconstruction') {
        await result.locator('[data-wr-route]').selectOption('1');
        await result.locator('[data-wr-seek]').fill('1061');
        await expect(result.locator('[data-wr-frame]')).toContainText('1061');
      } else if (slug === 'inverse-waves') {
        await result.locator('[data-inv-frame]').fill('54');
        await expect(result.locator('[data-inv-clock]')).toContainText('1205');
      } else {
        const toc = page.locator('.paper-toc');
        if (isMobile) await toc.locator('.paper-toc-toggle').click();
        await toc.locator('a[href="#gs-water-verdict"]').click();
        const water = page.locator('#gs-water-verdict');
        await expect(water).toBeInViewport();
        await water.locator('[data-verdict-setting="1"]').click();
        await page.locator('[data-language]').click();
        await expect(toc.locator('[aria-current="location"]')).toHaveAttribute('href','#gs-water-verdict');
        await expect(water.locator('[data-verdict-setting="1"]')).toHaveAttribute('aria-pressed','true');
        await page.reload();
        await expect(water).toBeInViewport();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
      expect(errors).toEqual([]);
    });
  }
}
