import {expect, test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {Group, MeshBasicMaterial, Vector3} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {createPatrol} from '../../src/scripts/footer-robot/anim1160.js';

async function rig(file) {
  const buf = await readFile(new URL('../../public/robots/' + file, import.meta.url));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(() => ({name:'no-textures', loadMaterial:async () => new MeshBasicMaterial()}));
  const {scene} = await loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
  const robot = new Group(), p = createPatrol({root:scene, robot, height:2.25});
  robot.position.y = -3.4;
  return p;
}

test('a greeting can pick up the decoded film pose at an arbitrary frame', async ({isMobile}) => {
  const [reference, live, film] = await Promise.all([
    rig('f1160.glb'), rig(isMobile ? 'f1160-live-mobile.glb' : 'f1160-live.glb'),
    readFile(new URL('../../src/scripts/footer-robot/patrol-film.json', import.meta.url), 'utf8').then(JSON.parse),
  ]);
  const env = {halfW:film.halfW}, dt = 1 / film.fps;
  const joints = ['Head_M','Chest_M','Wrist_R','Wrist_L','Elbow_R','Elbow_L','Ankle_R','Ankle_L'];
  const a = new Vector3(), b = new Vector3();
  reference.tick(0, env);
  let err = 0;
  for (let f = 0; f < film.start + film.frames; f++) {
    reference.at(f / film.fps, dt, env);
    const i = f - film.start;
    if (i < 0 || (i % 11 && i !== film.frames - 1)) continue;
    live.resumeMovie(film, (i + .25) / film.fps);
    expect(live.label).toBe(reference.label);
    for (const j of joints) err = Math.max(err, reference.bones[j].getWorldPosition(a).distanceTo(live.bones[j].getWorldPosition(b)));
  }
  expect(err, 'largest positional difference from the frame used to render the film').toBeLessThan(.002);
});
