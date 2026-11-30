import { test, expect } from '@playwright/test';

test('F1160 opens the full character plates and returns to the selected thumbnail', async ({ page }) => {
  await page.goto('/projects/f1160.html?lang=en#character-design');
  const gallery = page.locator('#character-design');
  await expect(gallery.getByRole('heading', {level: 2})).toBeInViewport();
  const plates = gallery.locator('.character-thumb');
  const dialog = gallery.getByRole('dialog');
  await expect(plates).toHaveCount(9);
  await plates.first().click();
  await expect(dialog.locator('img')).toHaveAttribute('src', /01\.webp$/);
  await dialog.getByRole('button', {name: 'Previous image'}).click();
  await expect(dialog.locator('footer p')).toContainText('9 / 9');
  await expect.poll(() => dialog.locator('img').evaluate(img => img.complete && img.naturalWidth)).toBe(2314);
  await dialog.getByRole('button', {name: 'Close'}).click();
  await expect(plates.last()).toBeFocused();
  await expect(plates.last()).toBeInViewport();

  await page.locator('[data-language]').click();
  await expect(gallery.getByRole('heading', {level: 2})).toHaveText('角色设计与材质');
  await expect(plates.last()).toBeInViewport();
  await plates.last().click();
  await dialog.getByRole('button', {name: '下一张'}).click();
  await expect(dialog.locator('footer p')).toContainText('1 / 9');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
