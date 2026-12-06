import { expect, test } from '@playwright/test';

test('keep the last frame until the both-robots still arrives', async ({page}) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/fx/f1160-shot2-frame13.webp', async route => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/en.html?lang=en#archive-f1160', {waitUntil:'domcontentloaded'});
    const card = page.locator('#archive-f1160');
    const scrub = card.locator('.archive-time input');
    const cue = card.locator('[data-archive-cue="13"]');
    const painted = card.locator('canvas:visible');
    await expect(card.locator('.archive-plane').first()).toHaveCSS('background-image', /data:image\/webp/);
    await scrub.fill('51');
    await expect(painted).toHaveCount(2);
    await cue.click();
    await expect(painted).toHaveCount(2);
    await expect(card.locator('.archive-frame-status')).toContainText('Loading frame 13');
    release();
    await expect(painted).toHaveCount(0);
    await expect(card.locator('.archive-frame-status')).toBeEmpty();
    expect(await card.locator('.archive-plane img').first().evaluate(img => img.naturalWidth)).toBe(960);
  } finally {
    release();
  }
});

for (const lang of ['en', 'zh']) {
  test(`SHOT2 frame cues and round trip from the ${lang} portfolio card`, async ({page, isMobile}) => {
    const home = lang === 'zh' ? '/index.html?lang=zh' : '/en.html?lang=en';
    await page.goto(home + '#archive-f1160', {waitUntil: 'domcontentloaded'});
    const card = page.locator('#archive-f1160');
    const slider = card.locator('.archive-time input');
    const handle = card.locator('.archive-handle');
    const pair = card.locator('[data-archive-cue="13"]');
    const cues = card.locator('[data-archive-cue]');
    const open = locator => isMobile ? locator.tap() : locator.click();
    await expect(slider).toHaveValue('13');
    await expect(cues).toHaveCount(1);
    await expect(pair).toHaveAttribute('aria-pressed', 'true');
    await expect(pair).toContainText(lang === 'zh' ? '双机同框' : 'Both robots');
    await open(pair);
    await expect(slider).toHaveValue('13');
    await expect(card.locator('.archive-plane img').first()).toHaveAttribute('src', /frame13\.webp$/);
    await expect.poll(() => card.locator('.archive-plane img').first().evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await expect(pair).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('.archive-time output')).toHaveText('13 / 101');
    await handle.press('PageDown');
    await slider.fill('51');
    await expect(card.locator('canvas:visible')).toHaveCount(2);
    await expect(slider).toHaveValue('51');
    await expect(handle).toHaveAttribute('aria-valuenow', '40');
    await handle.press('ArrowLeft');
    await expect(handle).toHaveAttribute('aria-valuenow', '39');
    await slider.fill('35');
    await expect(card.locator('canvas:visible')).toHaveCount(2);
    await expect(card.locator('.archive-cues [aria-pressed="true"]')).toHaveCount(0);
    await open(pair);
    const details = card.locator('.archive-open');
    await expect(details).toHaveAttribute('href', /pass=clay.*shotFrame=13/);
    await open(details);
    const pass = page.locator('[data-fx-pass="clay"]');
    const frame = page.locator('[data-fx-frame]');
    await expect(frame).toHaveValue('12');
    await expect(pass).toHaveAttribute('aria-pressed', 'true');
    await open(page.locator('[data-language]'));
    await expect(frame).toHaveValue('12');
    await expect(pass).toHaveAttribute('aria-pressed', 'true');
    // Wait for the film's saved chapter to be restored before tapping a different link.
    await page.addInitScript(() => {
      window.filmPageReady = new Promise(resolve => document.addEventListener('astro:page-load', () => resolve(true), {once:true}));
    });
    await page.reload({waitUntil: 'domcontentloaded'});
    await page.evaluate(() => window.filmPageReady);
    await expect(frame).toHaveValue('12');
    await open(page.locator('.back-wall'));
    await expect(page).toHaveURL(/#archive-f1160$/);
    await expect(pair).toContainText(lang === 'en' ? '双机同框' : 'Both robots');
    await expect(card.locator('.archive-wipe')).toBeInViewport();
    await expect(slider).toHaveValue('13');
    await expect(handle).toHaveAttribute('aria-valuenow', '39');
    await open(details);
    await expect(frame).toHaveValue('12');
    await page.goBack();
    await expect(card.locator('.archive-wipe')).toBeInViewport();
    await expect(slider).toHaveValue('13');
    await expect(handle).toHaveAttribute('aria-valuenow', '39');
  });
}
