import { expect, test } from '@playwright/test';

test('a late footer model waits for interaction without interrupting the visible movie', async ({ page, isMobile }) => {
  // Control model arrival independently of the runner's GPU and network. This tests
  // the actual page, video, and focus/viewport handlers at their loading boundary.
  await page.route('**/_astro/patrol.*.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export function mountPatrol(host, canvas, hooks) {
      const probe = window.footerLoadProbe = { enabled: true, loaded: false, draws: 0, greetings: 0, matched: null };
      let readFrame;
      function present() {
        if (!probe.enabled || !probe.loaded || probe.draws) return;
        if (readFrame) {
          const {film, seconds, aspect} = readFrame();
          probe.matched = {seconds, frames:film.frames, aspect};
        }
        probe.draws++;
        host.classList.add('is-ready');
        hooks.onReady('guard');
      }
      probe.finish = () => { probe.loaded = true; hooks.onModelReady(); present(); };
      return { matchMovie(read) { readFrame = read; }, setEnabled(value) { probe.enabled = value; present(); },
        salute() { probe.greetings++; hooks.onLabel('salute'); }, dispose() {} };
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
  const greet = host.getByRole('button', { name: isMobile ? '和 F1160 打个招呼' : 'Say hi to F1160', includeHidden: true });
  await expect(host.locator('.patrol-greet')).toBeHidden();
  const at = await video.evaluate(v => v.currentTime);
  await page.evaluate(() => window.footerLoadProbe.finish());
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(at + 0.25);
  expect(await page.evaluate(() => window.footerLoadProbe.draws)).toBe(0);
  await expect(host).not.toHaveClass(/is-ready/);
  await expect(greet).toBeVisible();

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
  const matched = await page.evaluate(() => window.footerLoadProbe.matched);
  if (isMobile) expect(matched).toBeNull(); // Offscreen re-entry has no visible movie to match.
  else {
    expect(matched.seconds).toBeGreaterThan(.15);
    expect(matched.aspect).toBeCloseTo(1360 / 840, 2);
    expect(matched.frames).toBeGreaterThan(1000);
  }
  await greet.focus();
  await greet.press(isMobile ? 'Space' : 'Enter');
  await expect(host).toHaveAttribute('data-state', 'salute');
  expect(await page.evaluate(() => window.footerLoadProbe.greetings)).toBe(1);
  await expect(host.getByRole('status')).toHaveText(isMobile ? '点头回礼' : 'Nodding back');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(host.locator('.patrol-greet')).toBeHidden();
  await expect(host.getByRole('status')).toHaveText('');
});
