import { test, expect } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`tool cards keep their footprint as visitors compare views in ${lang}`, async ({page, isMobile}) => {
    await page.goto((lang === 'en' ? '/research-tools.html?lang=en' : '/research-tools-zh.html?lang=zh') + '#oceanscope-card');
    const ocean = page.locator('#oceanscope-card');
    const lab = page.locator('#houdini-card');
    await expect(ocean.locator('[data-layer="heightA"]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const boxes = () => Promise.all([ocean.boundingBox(), lab.boundingBox()]);
    const initial = await boxes();
    async function checkSize() {
      const current = await boxes();
      for (const [i, box] of current.entries()) {
        expect(Math.abs(box.height - initial[i].height)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.width - initial[i].width)).toBeLessThanOrEqual(1);
      }
    }
    if (!isMobile) {
      expect(Math.abs(initial[0].height - initial[1].height)).toBeLessThanOrEqual(1);
    }
    for (const source of ['0','1']) {
      await ocean.locator(`[data-folio-mode="${source}"]`).click();
      await checkSize();
    }
    await ocean.locator('[data-layer="heightB"]').click();
    await ocean.locator('#timeline').press('End');
    await checkSize();
    for (const [param, view, run] of [[1,'clay',0],[2,'pair',2],[0,'render',1]]) {
      await lab.locator(`[data-sweep-param="${param}"]`).click();
      await lab.locator(`[data-sweep-view="${view}"]`).click();
      await lab.locator(`[data-sweep-run="${run}"]`).click();
      await expect(lab.locator('.sweep-viewport')).toHaveAttribute('data-view', view);
      await checkSize();
    }
    await lab.locator('[data-fluid-mode="replay"]').click();
    await lab.locator('[data-p05-select="b"]').selectOption('2');
    await lab.locator('[data-p05-view="difference"]').click();
    await checkSize();
    await lab.locator('[data-open-scores]').click();
    const scores = page.getByRole('dialog');
    await expect(scores).toBeVisible();
    await expect(scores.locator('table')).toHaveCount(2);
    await expect(scores.locator('table').first().locator('thead')).toContainText('C3');
    await checkSize();
    await scores.locator('[data-close-scores]').click();
    await expect(lab.locator('[data-open-scores]')).toBeFocused();
    await lab.locator('[data-fluid-mode="sweep"]').click();
    await checkSize();
  });
}
