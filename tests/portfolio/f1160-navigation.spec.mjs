import { test, expect } from '@playwright/test';

test('F1160 chapter links select the shot and restore its frame on return', async ({page, isMobile}) => {
  await page.goto('/en.html?lang=en#fx-shot2');
  await page.locator('#fx-shot2 .f1160-project').click();
  const outline = page.getByRole('navigation', {name: 'Film contents'});
  const active = page.locator('.film-layout .paper-toc [aria-current="location"]');
  await expect(active).toHaveAttribute('href', '#full-film');

  for (const id of ['character-design', 'maya-rigging', 'animation-tests', 'f1160-shot2', 'f1160-shot5']) {
    if (isMobile) await outline.getByRole('button').click();
    await outline.locator(`[href="#${id}"]`).click();
    await expect(page.locator('#' + id)).toBeInViewport();
    await expect(active).toHaveAttribute('href', '#' + id);
  }
  await page.locator('[data-fx-pass="clay"]').click();
  await page.locator('[data-fx-frame]').fill('32');
  await page.locator('[data-language]').click();
  await expect(active).toContainText('SHOT5 拆解');
  await expect(page.locator('[data-fx-readout]')).toContainText('33');

  await page.locator('[data-fx-shot="f1160-shot2"]').click();
  await expect(active).toHaveAttribute('href', '#f1160-shot2');
  await page.goBack();
  await expect(page.locator('#f1160-shot5')).toBeInViewport();
  await expect(active).toHaveAttribute('href', '#f1160-shot5');
  await expect(page.locator('[data-fx-pass="clay"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-fx-readout]')).toContainText('33');
  await page.reload();
  await expect(active).toHaveAttribute('href', '#f1160-shot5');
  await expect(page.locator('[data-fx-readout]')).toContainText('33');
});
