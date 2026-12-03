// Capture exactly one patrol lap (from one restart of the loop to the next) for a seamless video.
const { createRequire } = require('node:module');
const req = createRequire('E:/Projects/Scout-Portfolio-Claude/package.json');
const { chromium } = req('@playwright/test');
const fs = require('node:fs'), path = require('node:path');
const [out, wArg, fpsArg] = process.argv.slice(2);
const W = Number(wArg || 1280), fps = Number(fpsArg || 12);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: W, height: 1100 } });
  page.on('pageerror', e => console.log('pageerror', e.message));
  await page.goto('http://127.0.0.1:4393/footer.html', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.robotAPI);
  const box = await (await page.$('#foot')).boundingBox();
  const h = Math.floor(Math.min(box.height, W < 700 ? 760 : 470) / 2) * 2;
  // warm-up lap in-page: run until the loop restarts twice, note the frame index of each restart
  const [a, b] = await page.evaluate(fps => {
    robotAPI.manual(true); let prev = robotAPI.step, hits = [];
    for (let i = 0; hits.length < 3 && i < fps * 400; i++) { robotAPI.renderAt(1 + i / fps); const s = robotAPI.step; if (s === 0 && prev !== 0) hits.push(i); prev = s; }
    return [hits[1], hits[2]];
  }, fps);
  // replay from scratch on the same clock and record frames a..b-1
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForFunction(() => window.robotAPI);
  await page.evaluate(([fps, a]) => { robotAPI.manual(true); for (let i = 0; i < a; i++) robotAPI.renderAt(1 + i / fps); }, [fps, a]);
  for (let i = a; i < b; i++) {
    await page.evaluate(([fps, i]) => robotAPI.renderAt(1 + i / fps), [fps, i]);
    await page.screenshot({ path: path.join(out, String(i - a).padStart(4, '0') + '.png'), clip: { x: 0, y: box.y, width: box.width, height: h } });
  }
  console.log('lap seconds', ((b - a) / fps).toFixed(1), 'frames', b - a);
  await browser.close();
})();
