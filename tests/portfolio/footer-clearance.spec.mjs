import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { Group, Matrix4, MeshBasicMaterial, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createPatrol } from '../../src/scripts/footer-robot/anim1160.js';

async function loadRig(isMobile) {
  const bytes = await readFile(new URL('../../public/robots/' + (isMobile ? 'f1160-live-mobile.glb' : 'f1160-live.glb'), import.meta.url));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(() => ({ name: 'test-material', loadMaterial: async () => new MeshBasicMaterial() }));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const patrol = createPatrol({ root: scene, robot: new Group(), height: 2.25 });
  return { scene, patrol };
}

test('weight transfer starts from rest on the first frame after inspection', async ({ isMobile }) => {
  const { patrol } = await loadRig(isMobile);
  const fps = 60, env = { halfW: 544 / (2 * 336 / 3.4) };
  const prev = new Vector3(), now = new Vector3(), movement = [];
  let collecting = false, last = '';
  for (let i = 0; i < 40 * fps && movement.length < 4; i++) {
    const { label } = patrol.at(i / fps, 1 / fps, env);
    patrol.bones.Root_M.getWorldPosition(now);
    if (last === 'check' && label === 'walk') collecting = true;
    if (collecting) movement.push(Math.hypot(now.x - prev.x, now.y - prev.y));
    prev.copy(now);
    last = label;
  }
  expect(movement).toHaveLength(4);
  expect(movement[0]).toBeLessThan(.001);
  expect(movement[1]).toBeGreaterThan(movement[0]);
  expect(movement[2]).toBeGreaterThan(movement[1]);
  expect(movement[3]).toBeGreaterThan(movement[2]);
});

test('the prop and shoulder plates clear the torso through the patrol and greetings', async ({ isMobile }) => {
  const { scene, patrol } = await loadRig(isMobile);
  const chest = patrol.bones.Chest_M, wrist = patrol.bones.Wrist_R;
  const reference = chest.matrixWorld.clone(), center = chest.getWorldPosition(new Vector3());
  const prop = [], plates = [];
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    const count = mesh.geometry.attributes.position.count;
    if (mesh.parent === wrist && mesh.name.startsWith('pasted__')) {
      for (let i = 0, step = Math.max(1, Math.floor(count / 400)); i < count; i += step) {
        prop.push(wrist.worldToLocal(mesh.localToWorld(mesh.getVertexPosition(i, new Vector3()))));
      }
    }
    if (!mesh.name.startsWith('shou_shangbi_')) return;
    // The interior lips of the shoulder shells that crossed the front plate in the old animation.
    const left = mesh.name.includes('left'), bone = patrol.bones['Shoulder_' + (left ? 'L' : 'R')];
    const target = center.clone().add(left ? new Vector3(.272, .222, -.032) : new Vector3(-.196, .147, .163));
    let nearest, distance = Infinity;
    for (let i = 0; i < count; i++) {
      const vertex = mesh.localToWorld(mesh.getVertexPosition(i, new Vector3()));
      const d = vertex.distanceToSquared(target);
      if (d < distance) { nearest = vertex; distance = d; }
    }
    plates.push({ left, bone, point: bone.worldToLocal(nearest) });
  });
  expect(prop.length).toBeGreaterThan(100);
  expect(plates).toHaveLength(2);
  // Include the reachable card in both model tests so the full overhead reach is exercised.
  const fps = 24, env = { halfW: 8, scanLines: [-4, -4.8], cards: [{ x0: -2, x1: .5, y: 2.6 }] };
  const chestFrame = new Matrix4(), transform = new Matrix4(), v = new Vector3();
  const seen = new Set(), clearance = { jump: Infinity, salute: Infinity };
  let depth = Infinity;
  for (let frame = 0; frame < fps * 72; frame++) {
    if (frame === fps * 37) patrol.salute();
    if (frame === fps * 41) env.lockTarget = new Vector3(2, -3, 1.6);
    if (frame === fps * 43) delete env.lockTarget;
    const { label } = patrol.at(frame / fps, 1 / fps, env);
    if (frame % 3) continue;
    seen.add(label);
    chestFrame.copy(chest.matrixWorld).invert().premultiply(reference);
    transform.multiplyMatrices(chestFrame, wrist.matrixWorld);
    for (const point of prop) {
      v.copy(point).applyMatrix4(transform).sub(center);
      if (Math.abs(v.x) < .22 && v.y > -.23 && v.y < .29) depth = Math.min(depth, v.z);
    }
    for (const { left, bone, point } of plates) {
      if (label !== (left ? 'jump' : 'salute')) continue;
      v.copy(point).applyMatrix4(bone.matrixWorld).applyMatrix4(chestFrame).sub(center);
      if (Math.abs(v.z) < .2 && v.y > 0 && v.y < .3)
        clearance[label] = Math.min(clearance[label], v.x * (left ? 1 : -1));
    }
  }
  for (const action of ['jump', 'kneel', 'scan', 'walk', 'port', 'check', 'salute', 'lock']) expect(seen.has(action)).toBe(true);
  expect(Number.isFinite(depth)).toBe(true);
  expect(depth).toBeGreaterThan(.275);
  for (const value of Object.values(clearance)) {
    expect(Number.isFinite(value)).toBe(true);
    expect(value).toBeGreaterThan(.19);
  }
});
