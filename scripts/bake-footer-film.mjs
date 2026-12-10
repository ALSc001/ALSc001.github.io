// Use the same first frame and exclusive end as the 544 × 336, 60 fps film export.
// node scripts/bake-footer-film.mjs <first-frame> <end-frame>
import {readFile, writeFile} from 'node:fs/promises';
import {Group, MeshBasicMaterial} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {createPatrol} from '../src/scripts/footer-robot/anim1160.js';

const [start, end] = process.argv.slice(2).map(Number);
if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end <= start) throw Error('Expected first and exclusive end frame');
const fps = 60, stride = 18, halfW = 544 * 3.4 / (336 * 2), env = {halfW};
const bin = await readFile(new URL('../public/robots/f1160.glb', import.meta.url));
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(() => ({name:'neutral-material', loadMaterial:async () => new MeshBasicMaterial()}));
const {scene} = await loader.parseAsync(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), '');
const robot = new Group(), patrol = createPatrol({root:scene, robot, height:2.25});
robot.position.y = -3.4;
patrol.tick(0, env);
const samples = [];
for (let f = 0; f < end; f++) {
  if (f >= start && (f - start) % stride === 0) samples.push(patrol.movieSample());
  patrol.at(f / fps, 1 / fps, env);
}
// Keep transition times at full precision. Rounding a timestamp can move
// the kneel-to-stand boundary by one frame.
const json = JSON.stringify({start, frames:end - start, fps, stride, halfW, samples});
await writeFile(new URL('../src/scripts/footer-robot/patrol-film.json', import.meta.url), json + '\n');
console.log(samples.length, 'samples,', json.length, 'bytes');
