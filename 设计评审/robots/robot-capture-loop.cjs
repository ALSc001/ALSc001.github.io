// Capture exactly one showreel cycle so the video loops seamlessly.
const { createRequire } = require('node:module');
const req = createRequire('E:/Projects/Scout-Portfolio-Claude/package.json');
const { chromium } = req('@playwright/test');
const fs = require('node:fs'), path = require('node:path');
const [out, fpsArg, size] = process.argv.slice(2);
const fps = Number(fpsArg || 20), W = Number(size || 720);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: W, height: W } });
  page.on('pageerror', e => console.log('pageerror', e.message));
  await page.goto('http://127.0.0.1:4393/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.robotAPI);
  await page.addStyleTag({ content: '.ui,.cap{display:none}' });
  const period = await page.evaluate(() => { robotAPI.manual(true); return robotAPI.period(); });
  // warm-up pass: run one full cycle first so springs and blink timers are in their steady state
  const t0 = 1, frames = Math.round(period * fps);
  await page.evaluate(([t0, period, fps]) => { robotAPI.startLoop(t0); for (let i = 0; i < period * fps; i++) robotAPI.renderAt(t0 + i / fps); }, [t0, period, fps]);
  for (let i = 0; i < frames; i++) {
    const t = t0 + period + i / fps;
    await page.evaluate(tt => robotAPI.renderAt(tt), t);
    await page.screenshot({ path: path.join(out, String(i).padStart(4, '0') + '.png') });
  }
  console.log('period', period.toFixed(2), 'frames', frames);
  await browser.close();
})();
