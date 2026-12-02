// Print the bilingual CV from a local build, served under the live origin so PDF links point at the public site.
// Usage: pnpm exec astro build --outDir <buildDir>, then node scripts/print-cv.mjs <buildDir> [outDir=public/cv]
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const [buildDir, outDir = 'public/cv'] = process.argv.slice(2);
const origin = 'https://alsc001.github.io';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };

const browser = await chromium.launch({ channel: process.env.PORTFOLIO_BROWSER_CHANNEL || undefined });
for (const [lang, file] of [['zh', 'cv-zh.html'], ['en', 'cv.html']]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
  await page.route(origin + '/**', route => {
    const url = new URL(route.request().url());
    let local = path.join(buildDir, decodeURIComponent(url.pathname));
    if (local.endsWith(path.sep)) local = path.join(local, 'index.html');
    if (!fs.existsSync(local) || fs.statSync(local).isDirectory()) return route.fulfill({ status: 404, body: '' });
    if (local.endsWith('.mp4')) return route.fulfill({ status: 204, body: '' });
    route.fulfill({ status: 200, contentType: types[path.extname(local)] || 'application/octet-stream', body: fs.readFileSync(local) });
  });
  await page.route(url => !url.href.startsWith(origin), route => route.abort());
  await page.goto(`${origin}/${file}?lang=${lang}`, { waitUntil: 'load' });
  await page.waitForSelector('[data-cv-sheet]');
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await page.waitForTimeout(300);
  const out = path.join(outDir, `ALSc001-CV-${lang}.pdf`);
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  console.log('wrote', out);
  await page.close();
}
await browser.close();
