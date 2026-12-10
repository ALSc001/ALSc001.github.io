import { test, expect } from '@playwright/test';

test('the research card keeps frame, camera and probe together across views and languages', async ({ page, context, isMobile }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en.html?lang=en#reconstruction-card');
  const card = page.locator('#reconstruction-card');
  const map = card.locator('.paper-map');
  const camera = card.locator('[data-gentle-camera]');
  const probe = card.locator('.paper-profile input');
  const switchPanel = async (name) => {
    if (isMobile) await card.locator(`[data-paper-panel="${name}"]`).click();
  };

  if (isMobile) {
    await expect(camera).toBeHidden();
    await card.locator('[data-paper-map-select]').selectOption('plan');
  } else {
    await expect(camera).toBeVisible();
    await card.locator('[data-map="plan"]').click();
  }
  await map.locator('.split-input').press('End');
  await expect(map.locator('.split-input')).toHaveValue('100');
  await card.locator('[data-sample="5"]').click();
  await switchPanel('camera');
  await camera.selectOption('32');
  await expect(card.locator('[data-gentle-caption]')).toHaveText('Gentle sea · camera 32 · frame 1061');
  await card.locator('[data-gentle-frame]').selectOption('6');
  await expect(card.locator('[data-gentle-caption]')).toContainText('frame 1073');
  await switchPanel('profile');
  await probe.press('ArrowRight');
  await expect(card.locator('[data-col-label]')).toHaveText('Column 59');

  await page.locator('[data-language]').click();
  await expect(card.locator('[data-col-label]')).toHaveText('第 59 列');
  await expect(probe).toBeVisible();
  await card.locator('[data-share-paper]').click();
  await expect(card.locator('[data-share-status]')).toHaveText('已复制');
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  const recipient = await context.newPage();
  await recipient.goto(shared);
  const restored = recipient.locator('#paper-evidence');
  await expect(restored.locator('.paper-profile input')).toBeVisible();
  await expect(restored.locator('.paper-profile input')).toHaveValue('59');
  await expect(restored.locator('[data-gentle-camera]')).toHaveValue('32');
  await expect(restored.locator('[data-gentle-frame]')).toHaveValue('6');
  await expect(restored.locator('.paper-map')).toHaveAttribute('data-mode', 'plan');
  if (isMobile) await restored.locator('[data-paper-panel="surface"]').click();
  await expect(restored.locator('.split-input')).toBeVisible();
  await expect(restored.locator('.split-input')).toHaveValue('100');
});
