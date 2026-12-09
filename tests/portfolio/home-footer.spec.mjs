import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { Group, MeshBasicMaterial, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createPatrol } from '../../src/scripts/footer-robot/anim1160.js';

test('approaching the footer starts the 3D download before the strip is visible', async ({page, isMobile}) => {
  const models = [];
  await page.route('**/robots/f1160*.glb', route => {
    models.push(new URL(route.request().url()).pathname);
    return route.abort();
  });
  await page.goto('/en.html?lang=en');
  const strip = page.locator('.footer-patrol');
  await expect(strip).toHaveAttribute('data-mounted', '1');
  // Exercise the normal first screen, including idle callbacks.
  await page.evaluate(() => new Promise(resolve => requestIdleCallback(resolve, { timeout: 1500 })));
  await expect(strip).not.toBeInViewport();
  expect(await page.evaluate(() => performance.getEntriesByType('resource').some(entry => /\/patrol\.[\w-]+\.js/.test(entry.name)))).toBe(false);
  expect(models).toEqual([]);
  const webgl = await page.evaluate(() => {
    // Enable the footer renderer on software-GPU CI only after the normal intro is mounted.
    const url = new URL(location.href);
    url.searchParams.set('robot', '3d');
    history.replaceState(history.state, '', url);
    const ctx = document.createElement('canvas').getContext('webgl2');
    ctx?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(ctx);
  });
  await strip.evaluate(el => window.scrollBy({top: el.getBoundingClientRect().top - innerHeight * 1.6, behavior:'instant'}));
  await expect(strip).not.toBeInViewport();
  if (webgl) await expect.poll(() => models).toEqual([isMobile ? '/robots/f1160_m.glb' : '/robots/f1160.glb']);
  await strip.scrollIntoViewIfNeeded();
  await expect.poll(() => strip.locator('img').evaluate(img => img.complete && img.naturalWidth === 1360)).toBe(true);
  const movie = strip.locator('video');
  await expect(strip).toHaveClass(/has-movie/);
  await expect(movie).toBeVisible();
  await expect(strip.locator('img')).toBeHidden();
  expect(await movie.evaluate(v=>[v.videoWidth,v.videoHeight,Math.floor(v.duration)])).toEqual([1360,840,32]);
  await movie.evaluate(v=>{v.currentTime=12;});
  await expect(strip).toHaveAttribute('data-state','kneel');
  await expect.poll(() => movie.evaluate(v=> !v.paused && v.currentTime)).toBeGreaterThan(12);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(strip.locator('img')).toBeVisible();
  await expect.poll(() => movie.evaluate(v=>v.paused)).toBe(true);
});

test('the scan beam keeps its length while fading out', async ({ isMobile }) => {
  // Exercise the real rig and geometry. Beam coordinates do not need GPU rendering or textures.
  const model = isMobile ? 'f1160_m.glb' : 'f1160.glb';
  const bytes = await readFile(new URL('../../public/robots/' + model, import.meta.url));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(() => ({ name: 'test-material', loadMaterial: async () => new MeshBasicMaterial() }));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const patrol = createPatrol({ root: scene, robot: new Group(), height: 2.25 });
  const env = { halfW: isMobile ? 2.5 : 8, scanLines: [-4.4, -5.2] };
  let lastLength, lastTarget, fades = 0;
  patrol.goto(2, 0); // Start at the scan.
  for (let i = 0; i < 430; i++) {
    if (i === 330) env.lockTarget = new Vector3(env.halfW, -5, 1.6);
    if (i === 400) delete env.lockTarget;
    const frame = patrol.at(i / 60, 1 / 60, env);
    const length = frame.muzzle.distanceTo(frame.beamEnd);
    if (lastTarget && !frame.target) {
      expect(frame.laser).toBeGreaterThan(0);
      expect(length).toBeCloseTo(lastLength, 5);
      fades++;
    }
    lastLength = length;
    lastTarget = Boolean(frame.target);
  }
  expect(fades).toBe(2);
  expect(patrol.laser).toBe(0);
});

for (const lang of ['en', 'zh']) {
  test(`home contact anchor and footer destinations in ${lang}`, async ({ page, isMobile }) => {
    const entry = lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    await page.goto(entry + '#contact');
    const footer = page.getByRole('contentinfo');
    const heading = footer.getByRole('heading', { name: lang === 'en' ? 'Get in touch' : '联系我', exact: true });
    await expect(heading).toBeInViewport();
    const notes = footer.locator('.home-footer-notes section');
    await expect(notes.locator('h3')).toHaveText(lang === 'en' ? ['Now', 'About'] : ['近况', '关于我']);
    await expect(notes.first()).toContainText(lang === 'en' ? 'generating training data' : '生成训练数据');
    await expect(notes.nth(1)).toContainText(lang === 'en' ? 'technical art and graphics research' : '技术美术与图形学研究');
    await expect(notes.nth(1).getByRole('link')).toHaveAccessibleName(lang === 'en' ? 'View CV' : '看履历');
    const email = footer.getByRole('link', { name: 'scoutalchemist001@gmail.com' });
    await expect(email).toHaveAttribute('href', 'mailto:scoutalchemist001@gmail.com');
    if (isMobile) {
      for (const link of await footer.getByRole('link').all()) {
        const box = await link.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
      }
    } else {
      await page.goto(entry);
      await page.locator('.folio-mast .nav-contact').click();
      await expect(heading).toBeInViewport();
    }
    for (const [label, destination] of [
      ['Fluid Parameter Lab', 'tools'],
      [lang === 'en' ? 'View CV' : '看履历', 'cv'],
      [lang === 'en' ? 'Project index' : '项目目录', 'projects']
    ]) {
      await footer.getByRole('link', { name: label, exact: true }).click();
      await expect(page.locator('body')).toHaveAttribute('data-page', destination);
      await expect(page.locator('html')).toHaveAttribute('lang', new RegExp('^' + lang));
      await page.goBack();
      await expect(footer.locator('#home-contact-title')).toBeVisible();
    }
  });
}
