import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { Group, MeshBasicMaterial, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createPatrol } from '../../src/scripts/footer-robot/anim1160.js';

test('approaching the footer starts the 3D download before the strip is visible', async ({page, isMobile}) => {
  const models = [];
  await page.route(/\/robots\/f1160-live(?:-mobile)?\.glb(?:\?.*)?$/, route => {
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
  if (webgl) await expect.poll(() => models).toEqual([isMobile ? '/robots/f1160-live-mobile.glb' : '/robots/f1160-live.glb']);
  await strip.scrollIntoViewIfNeeded();
  await expect.poll(() => strip.locator('img').evaluate(img => img.complete && img.naturalWidth === 1360)).toBe(true);
  const movie = strip.locator('video');
  await expect(strip).toHaveClass(/has-movie/);
  await expect(movie).toBeVisible();
  await expect(strip.locator('img')).toBeHidden();
  expect(await movie.evaluate(v=>[v.videoWidth,v.videoHeight])).toEqual([1360,840]);
  const duration = await movie.evaluate(v => v.duration);
  expect(duration).toBeGreaterThan(30);
  await expect.poll(() => movie.evaluate(v => v.textTracks[0].cues?.length || 0)).toBeGreaterThan(0);
  const cues = await movie.evaluate(v => Array.from(v.textTracks[0].cues, cue => ({
    state: cue.text, start: cue.startTime, end: cue.endTime,
  })));
  // The cut is inside a planted guard pose on both sides of the loop.
  expect(cues.map(cue => cue.state)).toEqual(['guard','scan','sneak','kneel','check','walk','port','scan','walk','guard']);
  expect(cues.at(-1).end).toBeCloseTo(duration, 2);
  await movie.evaluate(v=>{v.currentTime=12;});
  await expect(strip).toHaveAttribute('data-state','kneel');
  await expect.poll(() => movie.evaluate(v=> !v.paused && v.currentTime)).toBeGreaterThan(12);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(strip.locator('img')).toBeVisible();
  await expect.poll(() => movie.evaluate(v=>v.paused)).toBe(true);
});

async function loadPatrol(isMobile) {
  const model = isMobile ? 'f1160-live-mobile.glb' : 'f1160-live.glb';
  const bytes = await readFile(new URL('../../public/robots/' + model, import.meta.url));
  const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
  const triangles = doc.meshes.flatMap(m => m.primitives).reduce((sum, p) => sum + doc.accessors[p.indices].count / 3, 0);
  expect(triangles).toBeLessThan(isMobile ? 350000 : 400000);
  // Keep the improved leg contours and baked shading within the original live model budget (+5%).
  expect(bytes.length).toBeLessThan((isMobile ? 5_679_756 : 8_232_168) * 1.05);
  expect(doc.materials.length).toBeLessThanOrEqual(8);
  expect(doc.images.length).toBeLessThanOrEqual(34);
  expect(doc.scenes[doc.scene ?? 0].extras.patrolBounds).toHaveLength(6);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(() => ({ name: 'test-material', loadMaterial: async () => new MeshBasicMaterial() }));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  return createPatrol({ root: scene, robot: new Group(), height: 2.25 });
}

test('the first stride shifts weight before lifting a foot', async ({ isMobile }) => {
  const patrol = await loadPatrol(isMobile);
  const env = { halfW: isMobile ? 2.5 : 8 };
  const position = bone => patrol.bones[bone].getWorldPosition(new Vector3());
  patrol.at(0, 1 / 60, env);
  const hip = position('Root_M');
  const towardSupport = position('Ankle_L').sub(position('Ankle_R')).setY(0).normalize();
  for (let i = 1; i <= 8; i++) patrol.at(i / 60, 1 / 60, env);
  expect([patrol.dbg().R, patrol.dbg().L]).toEqual([0, 0]);
  expect(position('Root_M').sub(hip).dot(towardSupport)).toBeGreaterThan(0.01);
  const toe = position('ToesEnd_R').y;
  let clearance = 0;
  for (let i = 9; i <= 28; i++) {
    patrol.at(i / 60, 1 / 60, env);
    clearance = Math.max(clearance, position('ToesEnd_R').y - toe);
  }
  expect(clearance).toBeGreaterThan(0.04);
  expect(clearance).toBeLessThan(0.10);
});

test('the scan beam keeps its length while fading out', async ({ isMobile }) => {
  const patrol = await loadPatrol(isMobile);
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

test('the pivot keeps a foot planted and the back toe settles in the kneel', async ({ isMobile }) => {
  const patrol = await loadPatrol(isMobile);
  const fps = isMobile ? 24 : 60;
  const env = { halfW: isMobile ? 2.5 : 8 };
  const rearToe = patrol.bones.ToesEnd_R;
  const point = new Vector3(), toeHeights = [];
  let turnSteps = 0, overlaps = 0;
  for (let i = 0; i < 35 * fps; i++) {
    patrol.at(i / fps, 1 / fps, env);
    const pose = patrol.dbg();
    if (pose.turn && (pose.L || pose.R)) {
      turnSteps++;
      if (pose.L && pose.R) overlaps++;
    }
    if (pose.kc === 'idle') toeHeights.push(rearToe.getWorldPosition(point).y);
  }
  expect(turnSteps).toBeGreaterThan(fps / 2);
  expect(overlaps).toBe(0);
  expect(toeHeights.length).toBeGreaterThan(fps / 2);
  expect(Math.min(...toeHeights)).toBeGreaterThan(0);
  expect(Math.max(...toeHeights)).toBeLessThan(0.02);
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
      await expect(page).toHaveURL(/#contact$/);
      await expect(footer).toBeFocused();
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
