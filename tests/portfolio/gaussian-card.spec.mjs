import { test, expect } from '@playwright/test';

test('the Gaussian card opens the paper or continues its selected view', async ({ page, context }) => {
  await page.goto('/en.html?lang=en');
  const card = page.locator('#gaussian-card');
  const compare = page.locator('#gs-compare');
  await card.locator('[data-gs-camera="030"]').click();
  await card.locator('[data-gs-view="wipe"]').click();
  await card.locator('[data-gs-cut]').fill('68');

  await card.getByRole('link', { name: 'Read study' }).click();
  await expect(page.locator('.gs-intro h1')).toBeInViewport();
  expect(new URL(page.url()).hash).toBe('');
  await page.goBack();
  await expect(card).toBeInViewport();
  await card.getByRole('link', { name: 'Continue comparison' }).click();
  await expect(compare).toBeInViewport();
  await expect(compare.locator('[data-gs-camera="030"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(compare.locator('[data-gs-layer]')).toHaveValue('gradePair');
  await expect(compare.locator('[data-gs-cut]')).toHaveValue('68');
  await page.goBack();

  await card.locator('[data-gs-medium="water"]').click();
  await card.locator('[data-gs-frame]').fill('1071');
  await page.locator('[data-language]').click();
  const resume = card.getByRole('link', { name: '继续对照' });
  const recipient = await context.newPage();
  await recipient.goto(await resume.evaluate(link => link.href));
  const restored = recipient.locator('#gs-compare');
  await expect(restored).toBeInViewport();
  await expect(restored).toHaveAttribute('data-medium', 'water');
  await expect(restored.locator('[data-gs-frame]')).toHaveValue('1071');
  await expect(recipient.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await recipient.close();
  await card.getByRole('link', { name: '阅读论文' }).click();
  await expect(page.locator('.gs-intro h1')).toBeInViewport();
});
