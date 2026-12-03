import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test('browse the research and tools in '+lang, async ({page, context, isMobile}) => {
    const open = el => isMobile ? el.tap() : el.press('Enter');
    const path = lang === 'en' ? '/research-tools.html' : '/research-tools-zh.html';
    const other = lang === 'en' ? '/research-tools-zh.html' : '/research-tools.html';
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh');
    await open(page.locator('.artist-identities a').last());
    await expect(page.locator('body')).toHaveAttribute('data-page', 'researchTools');
    expect(new URL(page.url()).pathname).toBe(path);
    const tiles = page.locator('[data-project-tile]');
    expect(await tiles.evaluateAll(items => items.map(el=>el.id))).toEqual([
      'reconstruction-card','inverse-card','oceanscope-card','houdini-card','gaussian-card'
    ]);
    await expect(page.locator('html')).toHaveAttribute('lang',lang === 'en' ? 'en' : 'zh-CN');
    const research = page.locator('#inverse-card');
    await open(research.locator('[data-wave-run="3"]'));
    await research.locator('#wave-card-frame').fill('21');
    await open(research.locator('h2 a'));
    await expect(page.locator('body')).toHaveAttribute('data-study','inverse');
    await open(page.locator('[data-language]'));
    await open(page.locator('.back-wall').first());
    await expect(research.locator('h2 a')).toBeInViewport();
    expect(new URL(page.url()).pathname).toBe(other);
    await expect(research.locator('[data-wave-run="3"]')).toHaveAttribute('aria-pressed','true');
    await expect(research.locator('#wave-card-frame')).toHaveValue('21');

    const ocean = page.locator('#oceanscope-card');
    await open(ocean.locator('[data-layer="heightB"]'));
    await ocean.locator('#timeline').fill('6');
    await open(ocean.locator('h2 a'));
    await expect(page.locator('body')).toHaveAttribute('data-page','ocean');
    await open(page.locator('[data-language]'));
    await open(page.locator('.back-wall').first());
    await expect(ocean.locator('h2 a')).toBeInViewport();
    await expect(ocean.locator('[data-layer="heightB"]')).toHaveAttribute('aria-pressed','true');
    await expect(ocean.locator('#timeline')).toHaveValue('6');
    expect(new URL(page.url()).pathname).toBe(path);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
    const shared = await context.newPage();
    await shared.goto(path);
    await expect(shared.locator('main h1')).toHaveText(lang==='en'?'Research & tools.':'研究与工具.');
    await expect(shared.locator('#gaussian-card [data-gs-card]')).toBeVisible();
    await shared.close();
    expect(errors).toEqual([]);
  });
}
