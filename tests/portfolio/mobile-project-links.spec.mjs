import { expect, test } from '@playwright/test';

async function checkTouchTargets(controls) {
  const sizes = await controls.evaluateAll(elements => elements
    .map(el => ({ box: el.getBoundingClientRect(), label: el.textContent.trim() }))
    .filter(({ box }) => box.width && box.height)
    .map(({ box, label }) => [label, box.width, box.height]));
  expect(sizes.length).toBeGreaterThan(0);
  for (const [label, width, height] of sizes) {
    expect(width, label).toBeGreaterThanOrEqual(44);
    expect(height, label).toBeGreaterThanOrEqual(44);
  }
}

for (const lang of ['en', 'zh']) {
  test(`the ${lang} reel has one clear next project and reachable share and return links`, async ({ page, context, isMobile }) => {
    const open = target => isMobile ? target.tap() : target.click();
    await page.goto((lang === 'en' ? '/en.html' : '/index.html') + '?lang=' + lang + '#archive-reels');
    await open(page.locator('#archive-reels a').filter({ hasText: 'CG Generalist Demo Reel' }));
    const reel = page.locator('#cg-reel');
    const links = reel.locator('nav');
    const next = links.locator('.case-next');
    await expect(next).toHaveCount(1);
    await expect(next).toContainText('OnePlus Pad');
    await expect(links.locator('a').first()).toHaveAttribute('href', /oneplus-pad/);
    await expect(links.locator('.reel-sources a')).toHaveCount(2);
    if (isMobile) {
      await checkTouchTargets(page.locator('.back-wall, #cg-reel nav a, [data-cg-copy], .folio-colophon a'));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(reel.locator('[data-cg-copy]'));
    await expect(reel.locator('[data-share-status]')).toHaveText(/copied|已复制/i);
    const url = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    expect(url.hash).toBe('#cg-reel');
    expect(url.searchParams.get('lang')).toBe(lang);

    if (isMobile) await next.tap({position: {x: 5, y: 4}});
    else await next.click();
    await expect(page).toHaveURL(url => url.pathname.includes('oneplus-pad') && url.hash === '#pad-shots');
    const kia = page.locator('.pad-credits .case-next');
    await open(kia);
    await expect(page).toHaveURL(/projects\/kia/);
    if (isMobile) await checkTouchTargets(page.locator('.case-path-links a, .back-wall, .view-share button'));
    const back = page.locator('.back-wall');
    if (isMobile) await back.tap({position: {x: 5, y: 4}});
    else await back.click();
    await expect(page).toHaveURL(url => url.hash === '#archive-kia');
    await expect(page.locator('#archive-kia')).toBeInViewport();
  });
}
