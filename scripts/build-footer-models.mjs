// Offline asset build. Run with Node and gltfpack 1.3 (path to the executable is optional).
// Keep the original textured rigs for close-ups and high-quality video capture.
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, rmdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Box3, Group, MeshBasicMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createPatrol } from '../src/scripts/footer-robot/anim1160.js';

const assets = new URL('../public/robots/', import.meta.url);
const temporary = await mkdtemp(path.join(tmpdir(), 'f1160-lod-'));
const executable = process.argv[2] || 'gltfpack';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(() => ({ name: 'offline-material', loadMaterial: async () => new MeshBasicMaterial() }));

function bakeRestPose(glb, extras) {
  const length = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + length).toString('utf8'));
  const scene = json.scenes[json.scene ?? 0];
  scene.extras = { ...scene.extras, ...extras };
  const text = Buffer.from(JSON.stringify(json));
  const padded = Buffer.alloc(Math.ceil(text.length / 4) * 4, 0x20);
  text.copy(padded);
  const out = Buffer.concat([glb.subarray(0, 20), padded, glb.subarray(20 + length)]);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(padded.length, 12);
  return out;
}

try {
  for (const [source, destination, ratio] of [
    ['f1160.glb', 'f1160-live.glb', '0.18'],
    ['f1160_m.glb', 'f1160-live-mobile.glb', '0.10']
  ]) {
    const original = await readFile(new URL(source, assets));
    const { scene } = await loader.parseAsync(original.buffer.slice(original.byteOffset, original.byteOffset + original.length), '');
    scene.updateMatrixWorld(true);
    const box = new Box3().setFromObject(scene);
    const { propRest } = createPatrol({ root: scene, robot: new Group(), height: 2.25 });
    if (!propRest) throw new Error('Expected the rest pose of the source rig');
    const file = path.join(temporary, destination);
    // Retain named parts, skinning and atlas coordinates. Aggressive simplification damages UV seams.
    execFileSync(executable, ['-i', fileURLToPath(new URL(source, assets)), '-o', file,
      '-cc', '-kn', '-km', '-ke', '-si', ratio, '-se', '0.014', '-sp', '-vpf', '-vtf'], { stdio: 'inherit' });
    await writeFile(new URL(destination, assets), bakeRestPose(await readFile(file), {
      patrolBounds: [...box.min.toArray(), ...box.max.toArray()], patrolPropRest: propRest
    }));
  }
} finally {
  for (const name of ['f1160-live.glb', 'f1160-live-mobile.glb']) await rm(path.join(temporary, name), { force: true });
  await rmdir(temporary);
}
