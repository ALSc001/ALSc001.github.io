import { expect, test } from '@playwright/test';
import { duration, flyToApple, flyToVFX, flock, perched } from '../../src/scripts/apple-camera/flight-motion.js';

test('the flock rests between research and VFX without loading 3D in reduced motion', async ({page, isMobile}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const requests = [];
  page.on('request', r => { if (r.url().endsWith('/flight.glb')) requests.push(r.url()); });
  await page.goto(isMobile ? '/en.html?lang=en' : '/index.html?lang=zh');
  const strip = page.locator('camera-flock');
  await strip.scrollIntoViewIfNeeded();
  await expect(strip).toHaveCSS('pointer-events', 'none');
  await expect.poll(() => strip.locator('canvas').evaluate(canvas => {
    const {width, height} = canvas;
    return canvas.getContext('2d').getImageData(0, 0, width, height).data.some(v => v > 0);
  })).toBe(true);
  const [research, wire, vfx] = await Promise.all(
    ['#gaussian-card', 'camera-flock', '#fx-shot2'].map(selector => page.locator(selector).boundingBox())
  );
  expect(wire.y).toBeGreaterThanOrEqual(research.y + research.height - 2);
  expect(wire.y + wire.height).toBeLessThanOrEqual(vfx.y + 2);
  await page.locator('[data-folio-filter="fx"]').click();
  await expect(strip).toBeHidden();
  await page.locator('[data-folio-filter="all"]').click();
  await expect(strip).toBeVisible();
  expect(requests).toEqual([]);
});

test('the camera never grows past landing size and both flights share the VFX perch', ({isMobile}) => {
  const view = {
    mobile: isMobile, h: 844, width: isMobile ? 332 : 1330, gap: isMobile ? 150 : 242,
    far: isMobile ? 18 : 33, ledgeSize: isMobile ? 38 : 65, adSize: isMobile ? 36 : 62,
    vfxX: isMobile ? 172 : 1110, vfxY: 286, adX: 245, adY: 2804
  };
  const resting = flock.map((_, i) => perched(view, i, 0));
  expect(resting).toHaveLength(6);
  expect(resting.every(pose => pose.x > view.width / 2)).toBe(true);
  for (let t = 0; t < duration; t += .05) {
    expect(flyToVFX(view, t).size).toBeLessThanOrEqual(view.ledgeSize);
  }
  const ledge = { x: view.vfxX, y: view.vfxY, size: view.ledgeSize, open: 0, shadow: 1 };
  expect(flyToVFX(view, duration / 2).shadow).toBe(0);
  expect(flyToVFX(view, duration)).toMatchObject(ledge);
  const range = view.adY - view.vfxY;
  expect(flyToApple(view, 0, 0, range, 0)).toMatchObject(ledge);
  expect(flyToApple(view, -range / 2, range / 2, range, 2).shadow).toBe(0);
  expect(flyToApple(view, -range, range, range, 4)).toMatchObject({
    x: view.adX, y: view.adY, size: view.adSize, open: 0, shadow: 1
  });
});
