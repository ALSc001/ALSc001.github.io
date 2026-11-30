import { test, expect } from '@playwright/test';

test('the paper outline follows reading position and restores a linked forecast', async ({ page, isMobile }) => {
  await page.goto('/projects/ocean-reconstruction.html?lang=en#parameter-comparison');
  const outline = page.locator('.paper-toc');
  const current = outline.locator('[aria-current="location"]');
  const toggle = outline.locator('.paper-toc-toggle');
  const jump = async (hash) => {
    if (isMobile) await toggle.click();
    await outline.locator(`a[href="${hash}"]`).click();
    await expect(page).toHaveURL(url => url.hash === hash);
    await expect(current).toHaveAttribute('href', hash);
    if (isMobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  };

  await expect(current).toHaveAttribute('href', '#parameter-comparison');
  await jump('#wr-pane-0');
  await jump('#wr-pane-1');
  await expect(page.locator('#wr-pane-1')).toBeVisible();
  await page.locator('[data-wr-horizon="1"]').click();
  await expect(page.locator('[data-wr-error]')).toContainText('4.41%');

  await page.goBack();
  await expect(current).toHaveAttribute('href', '#wr-pane-0');
  await expect(page.locator('#wr-pane-0')).toBeVisible();
  await page.goForward();
  await page.reload();
  await expect(current).toHaveAttribute('href', '#wr-pane-1');
  await expect(page.locator('#wr-pane-1')).toBeVisible();

  await page.locator('#capture-review').evaluate(section => section.scrollIntoView());
  await expect(current).toHaveAttribute('href', '#capture-review');
  await page.locator('[data-language]').click();
  await expect(current).toHaveAttribute('href', '#capture-review');
  await expect(current).toHaveText('版本对照与测速');
  if (isMobile) {
    await toggle.click();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
});
