import { test, expect } from '@playwright/test';

test('Fluid card switches experiments in place and restores a shared replay', async ({ page }) => {
  await page.goto('/index.html?lang=zh#houdini-card');
  const card = page.locator('#houdini-card');
  const sweep = card.locator('#fluid-sweep');
  const replay = card.locator('#fluid-replay');
  await expect(sweep).toBeVisible();
  await expect(replay).toBeHidden();
  await sweep.locator('[data-sweep-param="1"]').click();
  await sweep.locator('[data-sweep-run="2"]').click();
  await sweep.locator('[data-sweep-view="pair"]').click();
  await expect(sweep.locator('[data-sweep-readout]')).toContainText('U 6');

  await card.locator('[data-fluid-mode="replay"]').click();
  await expect(sweep).toBeHidden();
  await replay.locator('[data-p05-select="a"]').selectOption('2');
  await replay.locator('[data-p05-view="difference"]').click();
  await replay.locator('#p05-frame').focus();
  await page.keyboard.press('ArrowRight');
  await expect(replay.locator('[data-p05-clock]')).toContainText('1195');

  const shared = new URL(page.url());
  shared.searchParams.delete('labDemo');
  shared.hash = 'p05-replay';
  await page.goto(shared.href);
  await expect(replay).toBeVisible();
  await expect(replay.locator('[data-p05-select="a"]')).toHaveValue('2');
  await expect(replay.locator('[data-p05-view="difference"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(replay.locator('[data-p05-clock]')).toContainText('1195');

  await page.locator('[data-language]').click();
  await expect(card.locator('[data-fluid-mode="replay"]')).toHaveText('Compare replays');
  await card.locator('[data-fluid-mode="sweep"]').click();
  await expect(sweep.locator('[data-sweep-view="pair"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(sweep.locator('[data-sweep-readout]')).toContainText('U 6');
  await sweep.locator('[data-sweep-all]').click();
  await expect(page).toHaveURL(/parameter-lab-ocean\.html.*#ocean-data/);
  await expect(page.locator('[data-sweep-level]')).toHaveValue('3');
  await expect(page.locator('[data-sweep-rows] span')).toHaveCount(3);
  await expect(page.locator('[data-sweep-param="1"]')).toHaveAttribute('aria-pressed', 'true');
});
