import { test, expect } from '@playwright/test';

test('OceanScope keeps the selected sample when sharing from the compact card', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en.html?lang=en#oceanscope-card');
  const card = page.locator('#oceanscope-card');
  await card.locator('[data-folio-mode="0"]').click();
  await expect(card.locator('[data-surface="wave"]')).toBeVisible();
  await card.locator('[data-folio-mode="1"]').click();
  await card.locator('[data-layer="heightB"]').click();
  await card.locator('[data-ocean-row]').press('ArrowLeft');
  await card.locator('.paper-profile input').press('ArrowRight');
  await card.locator('#timeline').press('End');
  await expect(card.locator('#clock')).toContainText('1096');

  await card.locator('#expand').click();
  await expect(card.locator('.viewer.expanded')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(card.locator('#expand')).toHaveAttribute('aria-pressed', 'false');

  await card.locator('[data-share-transect]').click();
  await expect(card.locator('[data-share-status]')).toHaveText('Copied');
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(shared).hash).toBe('#oceanscope-card');
  const recipient = await context.newPage();
  await recipient.goto(shared);
  const restored = recipient.locator('#oceanscope-card');
  await expect(restored.locator('[data-ocean-row]')).toHaveValue('22');
  await expect(restored.locator('.paper-profile input')).toHaveValue('59');
  await expect(restored.locator('[data-layer="heightB"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(restored.locator('#clock')).toContainText('1096');
});
