import { test, expect } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test('the '+lang+' home shortcut opens the eight selected works', async ({ page, request }) => {
    const url = lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    const label = lang === 'en' ? 'Selected work' : '精选作品';
    const initial = await request.get(url);
    expect(await initial.text()).toMatch(/class="selected-work-link" href="#selected-work"/);
    await page.goto(url);
    const locale = page.locator('[data-language]');
    const heading = page.locator('#selected-work');
    const first = page.locator('.archive-tile').first();
    await expect(locale).toBeVisible();
    await expect(page.locator('.artist-intro .artist-byline')).toHaveText('Scout Liao');
    const shortcut = page.locator('.artist-actions').getByRole('link', { name: label, exact: true });
    await expect(shortcut).toBeInViewport({ ratio: 1 });
    await shortcut.click();
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(first.locator('.archive-screen')).toBeInViewport();
    const tiles = page.locator('.archive-tile');
    await expect(tiles).toHaveCount(8);
    const widths = await tiles.evaluateAll(cards => cards.map(card => card.getBoundingClientRect().width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    await expect(page.locator('.archive-actions a')).toHaveAttribute('href', 'https://www.scoutl.com/');
    await first.locator('h3 a').click();
    await expect(page.locator('#full-film video').first()).toBeAttached();
    await page.goBack();
    await expect(heading).toBeInViewport();
    await locale.click();
    await expect(heading).toHaveText(lang === 'en' ? '精选作品' : 'Selected work');
    await expect(heading).toBeInViewport();
  });
}
