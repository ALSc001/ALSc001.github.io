import { test, expect } from '@playwright/test';

for (const [path, names] of [
  ['/en.html?lang=en', ['Color', 'Clay', 'Wireframe']],
  ['/index.html?lang=zh', ['彩色', '白模', '线框']],
]) {
  test('the homepage robot plays on arrival and changes passes on one clock at ' + path, async ({ page, isMobile }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const robot = page.locator('.artist-intro .home-robot');
    const video = robot.locator('video');
    await expect(robot).toBeInViewport();
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0.15);
    await expect(robot).toHaveClass(/is-playing/);
    const pixelsPerMaterial = await video.evaluate(v => v.videoWidth / 3);
    expect(pixelsPerMaterial).toBe(isMobile ? 896 : 1280);
    expect(await video.evaluate(v => v.videoHeight)).toBe(pixelsPerMaterial);
    const figure = await robot.boundingBox();
    const caption = await robot.locator('figcaption').boundingBox();
    expect(caption.y).toBeGreaterThan(figure.y + figure.height * 0.85);
    expect(caption.height).toBeLessThan(16);
    const start = await video.evaluate(v => v.currentTime);
    const rail = robot.locator('.rail');
    const well = await robot.locator('.glass').boundingBox();
    const x = well.x + well.width / 2;
    const center = well.y + well.height / 2;
    if (isMobile) await page.touchscreen.tap(x, center);
    else await page.mouse.click(x, center);
    await expect(robot.locator('.surface')).toHaveText(names[1]);

    if (isMobile) {
      const session = await page.context().newCDPSession(page);
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y:center }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y:center + well.height/3 }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await session.detach();
    } else {
      await page.mouse.move(x, center);
      await page.mouse.down();
      await page.mouse.move(x, center + well.height/3, { steps: 4 });
      await page.mouse.up();
    }
    await expect(robot.locator('.surface')).toHaveText(names[2]);
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime)).toBeGreaterThan(start);
    await page.locator('[data-language]').click();
    await expect(robot.locator('.surface')).toHaveText(names[2] === '线框' ? 'Wireframe' : '线框');
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime)).toBeGreaterThan(start);
    await rail.focus();
    await page.keyboard.press('Home');
    await expect(robot.locator('.surface')).toHaveText(names[0] === '彩色' ? 'Color' : '彩色');
  });
}
