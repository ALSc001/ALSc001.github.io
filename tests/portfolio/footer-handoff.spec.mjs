import { expect, test } from '@playwright/test';

test('a late footer model waits for interaction without interrupting the visible movie', async ({ page, isMobile }) => {
  // Control model arrival independently of the runner's GPU and network. This tests
  // the actual page, video, and focus/viewport handlers at their loading boundary.
  await page.route('**/_astro/patrol.*.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export function mountPatrol(host, canvas, hooks) {
      const probe = window.footerLoadProbe = { enabled: true, loaded: false, draws: 0 };
      function present() {
        if (!probe.enabled || !probe.loaded || probe.draws) return;
        probe.draws++;
        host.classList.add('is-ready');
        hooks.onReady('guard');
      }
      probe.finish = () => { probe.loaded = true; present(); };
      return { setEnabled(value) { probe.enabled = value; present(); }, salute() {}, dispose() {} };
    }`,
  }));
  const entry = isMobile ? '/index.html?lang=zh' : '/en.html?lang=en';
  await page.goto(entry);
  const host = page.locator('.footer-patrol'), video = host.locator('video');
  await expect(host).toHaveAttribute('data-mounted', '1');
  const available = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    history.replaceState(history.state, '', location.href + '&robot=3d');
    return !!gl;
  });
  test.skip(!available, 'This browser can only play the recorded patrol.');
  await host.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.footerLoadProbe?.enabled)).toBe(false);
  await expect(video).toBeVisible();
  const at = await video.evaluate(v => v.currentTime);
  await page.evaluate(() => window.footerLoadProbe.finish());
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(at + 0.25);
  expect(await page.evaluate(() => window.footerLoadProbe.draws)).toBe(0);
  await expect(host).not.toHaveClass(/is-ready/);

  if (isMobile) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(host).not.toBeInViewport();
    await host.scrollIntoViewIfNeeded();
  } else {
    await page.locator('.home-footer-email').focus();
  }
  await expect(host).toHaveClass(/is-ready/);
  await expect(video).toBeHidden();
  await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
  expect(await page.evaluate(() => window.footerLoadProbe.draws)).toBe(1);
});
