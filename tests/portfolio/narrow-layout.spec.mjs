import { expect, test } from '@playwright/test';

test('the frame controls still fit when the F1160 recording cannot load', async ({page}) => {
  await page.setViewportSize({width:320, height:720});
  await page.route('**/fx/f1160-shot2.mp4', route => route.abort());
  await page.goto('/projects/shot2-en.html#f1160-shot2');
  const controls = page.locator('.fx-transport');
  await controls.scrollIntoViewIfNeeded();
  await expect(controls.locator('output')).toHaveText('Clip unavailable');
  const expand = controls.locator('[data-fx-expand]');
  const box = await expand.boundingBox();
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await expand.click();
  await expect(expand).toHaveAttribute('aria-expanded', 'true');
});

for (const lang of ['en', 'zh']) {
  test(`Gaussian recordings and OceanScope navigation fit the viewport in ${lang}`, async ({page, isMobile}) => {
    if (isMobile) await page.setViewportSize({width:320, height:720});
    const width = page.viewportSize().width;
    const paper = lang === 'en' ? 'gaussian-media' : 'gaussian-media-zh';
    await page.goto(`/projects/${paper}.html?lang=${lang}#smoke-capture`);
    const recordings = page.locator('.gs-recordings');
    await recordings.locator('[data-record-medium="water"]').click();
    const chooser = recordings.getByRole('combobox');
    await chooser.selectOption('water-eight-detail');
    await expect(recordings).toHaveAttribute('data-clip', 'water-eight-detail');
    await expect(page.locator('footer a[href="https://github.com/ALSc001"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (isMobile) {
      const row = await recordings.locator('.gs-record-options').boundingBox();
      const control = await chooser.boundingBox();
      expect(Math.abs(row.width - control.width)).toBeLessThan(1);
      expect(control.y).toBeGreaterThan(row.y);
    }

    await page.goto(`/oceanscope-review/${lang}.html#step-3`);
    const language = page.locator('.mast [data-language]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const button = await language.boundingBox();
    expect(button.x + button.width).toBeLessThanOrEqual(width);
    expect(button.height).toBeGreaterThanOrEqual(44);
    await language.click();
    const other = lang === 'en' ? 'zh' : 'en';
    await expect(page).toHaveURL(new RegExp(other + '\\.html#step-3$'));
    await expect(page.locator('[data-step="3"]')).toHaveAttribute('aria-current', 'step');
  });
}
