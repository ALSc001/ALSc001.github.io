import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { Euler, Group, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createPatrol } from '../../src/scripts/footer-robot/anim1160.js';

async function loadRig(isMobile) {
  const name = isMobile ? 'f1160-live-mobile.glb' : 'f1160-live.glb';
  const data = await readFile(new URL('../../public/robots/' + name, import.meta.url));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(() => ({ name: 'test-material', loadMaterial: async () => new MeshBasicMaterial() }));
  const { scene } = await loader.parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '');
  return createPatrol({ root: scene, robot: new Group(), height: 2.25 });
}

test('the scout looks back twice and completes a single nod through repeated taps', async ({ isMobile }) => {
  const patrol = await loadRig(isMobile);
  const { Head_M: head, HeadEnd_M: top } = patrol.bones;
  const up = top.getWorldPosition(new Vector3()).sub(head.getWorldPosition(new Vector3())).normalize();
  const neutralInv = new Quaternion().setFromUnitVectors(up, new Vector3(0, 1, .12).normalize())
    .multiply(head.getWorldQuaternion(new Quaternion())).invert();
  const pose = () => {
    const world = new Euler().setFromQuaternion(head.getWorldQuaternion(new Quaternion()).multiply(neutralInv), 'YXZ');
    return { yaw: world.y - patrol.dbg().yaw, pitch: world.x, tilt: world.z, facing: world.y };
  };

  const fps = isMobile ? 24 : 60, dt = 1 / fps, env = { halfW: isMobile ? 2.5 : 7.2 };
  let t = 0;
  while (patrol.at(t, dt, env).label !== 'guard' && t < 20) t += dt;
  expect(patrol.label).toBe('guard');
  function advance(frames) {
    for (let i = 0; i < frames; i++) patrol.at(t += dt, dt, env);
  }
  const guard = [];
  for (let i = 0; i < Math.ceil(3.5 * fps); i++) { guard.push(pose()); advance(1); }
  const at = (trace, seconds) => trace[Math.round(seconds * fps)];
  expect(at(guard, 1.1).yaw).toBeLessThan(-.32);
  expect(at(guard, 1.9).yaw).toBeGreaterThan(.10);
  expect(at(guard, 2.8).yaw).toBeLessThan(-.35);
  expect(Math.abs(at(guard, 2.1).tilt)).toBeLessThan(.04);
  expect(at(guard, 2.7).tilt).toBeGreaterThan(.17);
  expect(at(guard, 2.9).tilt).toBeGreaterThan(.17);
  expect(Math.abs(at(guard, 3.4).tilt)).toBeLessThan(.07);

  patrol.salute();
  const reply = [];
  for (let i = 0; i < Math.ceil(2.35 * fps); i++) {
    if (i === Math.round(.47 * fps) || i === Math.round(1.7 * fps)) patrol.salute();
    advance(1);
    reply.push({ ...pose(), label: patrol.label });
  }
  expect(at(reply, .49).pitch).toBeLessThan(-.075);
  expect(at(reply, 1.1).pitch).toBeGreaterThan(.22);
  expect(Math.abs(at(reply, 1.1).facing)).toBeLessThan(.18);
  expect(at(reply, 1.7).pitch).toBeLessThan(.07);
  expect(at(reply, 2.0).label).toBe('salute');
  expect(at(reply, 2.28).label).not.toBe('salute');
  patrol.salute(); advance(1);
  expect(patrol.label).toBe('salute');
});

test('a tap at the top of a jump is answered once after the landing', async ({ isMobile }) => {
  const [control, tapped] = await Promise.all([loadRig(isMobile), loadRig(isMobile)]);
  const fps = isMobile ? 24 : 60, dt = 1 / fps;
  const env = { halfW: 8, cards: [{ x0: -2, x1: .5, y: 3.6, i: 0 }] };
  const focused = { ...env, lockTarget: new Vector3(1, -4, 1.6) };
  let touch = -1, firstGreeting = -1, lastGreeting = -1, greetings = 0, previous = '';
  const a = new Vector3(), b = new Vector3();
  for (let i = 0; i < fps * 45; i++) {
    const inJump = control.at(i * dt, dt, env).label === 'jump';
    // A visitor taps at the apex, then crosses the address still in flight.
    const state = tapped.at(i * dt, dt, inJump && touch >= 0 ? focused : env);
    if (touch < 0 && state.touch) { touch = i; tapped.salute(); }
    if (touch < 0) continue;
    if (inJump) {
      expect(state.label).toBe('jump');
      for (const n of ['Root_M', 'Head_M', 'Ankle_R', 'Ankle_L']) {
        expect(tapped.bones[n].getWorldPosition(a).distanceTo(control.bones[n].getWorldPosition(b))).toBeLessThan(.0001);
      }
      if (i - touch === 3) tapped.salute();
    }
    if (state.label === 'salute') {
      if (previous !== 'salute') { greetings++; firstGreeting = i; }
      lastGreeting = i;
    }
    previous = state.label;
    if (firstGreeting >= 0 && i > firstGreeting + Math.ceil(2.5 * fps)) break;
  }
  expect(touch).toBeGreaterThan(0);
  expect(greetings).toBe(1);
  expect((firstGreeting - touch) * dt).toBeGreaterThan(.85);
  expect((lastGreeting - firstGreeting + 1) * dt).toBeCloseTo(2.2, 1);
});

test('greeting during patrol leaves the ongoing grip, kneel and footfall intact', async ({ isMobile }) => {
  const [normal, tapped] = await Promise.all([loadRig(isMobile), loadRig(isMobile)]);
  const fps = isMobile ? 24 : 60, dt = 1 / fps;
  const env = { halfW: 7.2, scanLines: [-3.1, -3.8] };
  const a = new Vector3(), b = new Vector3(), q = new Quaternion(), r = new Quaternion(), prev = new Quaternion();
  const parts = ['Root_M', 'Chest_M', 'Wrist_R', 'Wrist_L', 'Ankle_R', 'Ankle_L'];
  let t = 0;
  for (const [step, pose, when] of [[0, 'walk', 2.75], [2, 'scan', 1.25],
    [6, 'kneel', 2.5], [6, 'kneel', 4.8], [8, 'check', 1.35], [10, 'port', 1], [1, 'lock', 1]]) {
    const frameEnv = pose === 'lock' ? { ...env, lockTarget: new Vector3(1, .7, 1.6) } : env;
    for (const p of [normal, tapped]) p.goto(step, t);
    for (let i = 0; i < Math.round(when * fps); i++) {
      t += dt; normal.at(t, dt, frameEnv); tapped.at(t, dt, frameEnv);
    }
    expect(tapped.label).toBe(pose);
    tapped.salute();
    tapped.bones.Head_M.getWorldQuaternion(prev).normalize();
    let maxOffset = 0, maxRotation = 0, maxHeadSpeed = 0;
    for (let i = 0; i < Math.ceil(2.8 * fps); i++) {
      t += dt; normal.at(t, dt, frameEnv); tapped.at(t, dt, frameEnv);
      if (i === Math.floor(fps / 2)) tapped.salute();
      maxOffset = Math.max(maxOffset, tapped.muzzle.distanceTo(normal.muzzle));
      for (const k of parts) {
        maxOffset = Math.max(maxOffset, tapped.bones[k].getWorldPosition(a).distanceTo(normal.bones[k].getWorldPosition(b)));
        maxRotation = Math.max(maxRotation, tapped.bones[k].getWorldQuaternion(q).normalize()
          .angleTo(normal.bones[k].getWorldQuaternion(r).normalize()));
      }
      tapped.bones.Head_M.getWorldQuaternion(q).normalize();
      maxHeadSpeed = Math.max(maxHeadSpeed, prev.angleTo(q) * fps); prev.copy(q);
      if (i === fps) expect(tapped.label).toBe('salute');
    }
    expect(tapped.label).toBe(normal.label);
    expect(maxOffset, pose + ' torso and limb drift').toBeLessThan(0.0001);
    expect(maxRotation, pose + ' torso and limb rotation drift').toBeLessThan(0.0001);
    expect(maxHeadSpeed, pose + ' instantaneous head turn in rad/s').toBeLessThan(6);
  }
});
