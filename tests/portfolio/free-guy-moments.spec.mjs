import { expect, test } from '@playwright/test';

async function expectPausedFrame(desk, number) {
  await expect(desk.locator('[data-fx-frame]')).toHaveValue(String(number - 1));
  await expect.poll(() => desk.locator('video').evaluate(video =>
    video.paused && !video.seeking && video.readyState >= 2 && 1 + Math.floor(video.currentTime * 24)
  )).toBe(number);
}

test('the wall-break keyframes, panel and timeline stay in sync across languages and shared links', async ({page, context}) => {
  await page.goto('/projects/free-guy.html?lang=en#breakdown');
  const desk = page.locator('#breakdown');
  const moment = number => desk.locator(`[data-fx-moment-list] button[data-frame="${number}"]`);
  await expectPausedFrame(desk, 30);
  await moment(45).click();
  await expectPausedFrame(desk, 45);
  await desk.locator('[data-fx-pass="right"]').click();
  await page.locator('[data-language]').click();
  await expect(moment(45)).toHaveAttribute('aria-current', 'true');
  await expect(moment(45)).toContainText('前轮腾空');
  await expect(desk.locator('[data-fx-film]')).toHaveAttribute('data-panel', 'right');
  await expectPausedFrame(desk, 45);

  const shared = await context.newPage();
  await shared.goto(page.url());
  await expectPausedFrame(shared.locator('#breakdown'), 45);
  await expect(shared.locator('[data-fx-pass="right"]')).toHaveAttribute('aria-pressed', 'true');
  await shared.close();

  await desk.locator('[data-fx-frame]').fill('36');
  await expectPausedFrame(desk, 37);
  await expect(desk.locator('[data-fx-moment-list] [aria-current="true"]')).toHaveCount(0);
  await desk.locator('[data-fx-play]').click();
  await expect(desk.locator('video')).toHaveJSProperty('paused', false);
  await page.locator('[data-language]').click();
  await expect(desk.locator('video')).toHaveJSProperty('paused', false);
  await moment(30).click();
  await expectPausedFrame(desk, 30);
  await expect(moment(30)).toHaveAttribute('aria-current', 'true');
});
