import { test, expect } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test('the '+lang+' home shortcut opens the eight selected works', async ({ page, request }) => {
    const url = lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    const label = lang === 'en' ? 'VFX & commercial work' : '影视与商业作品';
    const initial = await request.get(url);
    const html = await initial.text();
    expect(html).toMatch(/class="selected-work-link" href="#selected-work"/);
    expect(html).toMatch(/<h1[^>]*>Scout Liao<\/h1>/);
    expect(html).toMatch(/class="artist-byline"[^>]*>廖雪帆</);
    await page.goto(url);
    const locale = page.locator('[data-language]');
    const heading = page.locator('#selected-work');
    const first = page.locator('.archive-tile').first();
    await expect(locale).toBeVisible();
    await expect(page.locator('.artist-intro .artist-byline')).toHaveText('廖雪帆');
    await expect(page.getByRole('heading', {level:1,name:'Scout Liao',exact:true})).toHaveText('Scout Liao');
    await expect(locale).toHaveText('EN / 中');
    await expect(locale.locator('.selected')).toHaveText(lang === 'en' ? 'EN' : '中');
    const shortcut = page.locator('.artist-actions').getByRole('link', { name: label, exact: true });
    await expect(shortcut).toBeInViewport({ ratio: 1 });
    await shortcut.click();
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(first.locator('.archive-screen')).toBeInViewport();
    const tiles = page.locator('.archive-tile');
    await expect(tiles).toHaveCount(8);
    const cut = lang === 'en' ? 'Watch the current cut · 3:14' : '观看当前剪辑 · 3:14';
    await expect(first.locator('[data-archive-film]')).toContainText(cut);
    await expect(page.locator('#fx-shot2 .f1160-project')).toContainText(cut);
    const widths = await tiles.evaluateAll(cards => cards.map(card => card.getBoundingClientRect().width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    await expect(page.locator('.home-footer-end a[href="https://www.scoutl.com/"]')).toHaveAttribute('href', 'https://www.scoutl.com/');
    await first.locator('h3 a').click();
    await expect(page.locator('#full-film video').first()).toBeAttached();
    await expect(page.locator('#full-film figcaption strong')).toHaveText(cut);
    await expect(page.locator('#full-film video')).toHaveAccessibleName(cut);
    await page.goBack();
    await expect(heading).toBeInViewport();
    await locale.click();
    await expect(locale.locator('.selected')).toHaveText(lang === 'en' ? '中' : 'EN');
    await expect(heading).toHaveText(lang === 'en' ? '影视与商业作品' : 'VFX & commercial work');
    await expect(heading).toBeInViewport();
  });
}
