import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { Box3, Group, Matrix4, MeshBasicMaterial, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createPatrol } from '../../src/scripts/footer-robot/anim1160.js';

// Index the projected triangles in small cells. A point counts as embedded
// only if all three axis rays agree it is inside and away from either surface.
function axisQuery(points, index, x, y, z) {
  const cells = new Map(), cell = n => Math.floor(n * 40), key = (u, v) => u + ',' + v;
  for (let i = 0; i < (index?.count ?? points.length); i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => points[index ? index.getX(i + k) : i + k]);
    const u = b[x] - a[x], v = b[y] - a[y], h = c[x] - a[x], j = c[y] - a[y];
    const determinant = u * j - v * h;
    if (Math.abs(determinant) < 1e-12) continue;
    const tri = [a[x], a[y], j / determinant, -h / determinant, -v / determinant, u / determinant,
      a[z], b[z] - a[z], c[z] - a[z]];
    for (let ix = cell(Math.min(a[x], b[x], c[x])); ix <= cell(Math.max(a[x], b[x], c[x])); ix++)
      for (let iy = cell(Math.min(a[y], b[y], c[y])); iy <= cell(Math.max(a[y], b[y], c[y])); iy++) {
        const k = key(ix, iy);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(tri);
      }
  }
  return (p, tolerance) => {
    const hits = [];
    for (const q of cells.get(key(cell(p[x]), cell(p[y]))) || []) {
      const dx = p[x] - q[0], dy = p[y] - q[1];
      const i = dx * q[2] + dy * q[3], j = dx * q[4] + dy * q[5];
      if (i < 0 || j < 0 || i + j > 1) continue;
      const d = q[6] + i * q[7] + j * q[8] - p[z];
      if (Math.abs(d) < tolerance) return false;
      if (d > 0 && !hits.some(hit => Math.abs(hit - d) < .000025)) hits.push(d);
    }
    return hits.length % 2 === 1;
  };
}

function shell(mesh, side) {
  // Individual cast-metal pieces are rigid. Use their actual skin bone so a
  // finger plate follows its own joint even if more finger animation is added.
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  const joints = new Set();
  if (mesh.isSkinnedMesh) for (let i = 0; i < position.count; i++) for (let k = 0; k < 4; k++)
    if (skinWeight.getComponent(i, k) > .001) joints.add(skinIndex.getComponent(i, k));
  if (joints.size > 1) throw new Error('Expected a rigid shell on ' + mesh.name);
  const joint = mesh.isSkinnedMesh ? mesh.skeleton.bones[[...joints][0]] : mesh;
  const points = Array.from({ length: position.count }, (_, i) => mesh.localToWorld(mesh.getVertexPosition(i, new Vector3())));
  const stride = Math.max(1, Math.ceil(points.length / 210));
  return { name: mesh.name, side, joint, restInverse: joint.matrixWorld.clone().invert(), fromRest: new Matrix4(), toRest: new Matrix4(),
    restBox: new Box3().setFromPoints(points), worldBox: new Box3(), samples: points.filter((_, i) => i % stride === 0),
    axes: [['x','y','z'], ['y','z','x'], ['z','x','y']].map(a => axisQuery(points, mesh.geometry.index, ...a)) };
}

test('inspection keeps the free fingers, palm and forearm outside the prop and the opposite hand', async ({ isMobile }) => {
  const name = isMobile ? 'f1160-live-mobile.glb' : 'f1160-live.glb';
  const bytes = await readFile(new URL('../../public/robots/' + name, import.meta.url));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register(() => ({ name: 'neutral-material', loadMaterial: async () => new MeshBasicMaterial() }));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const patrol = createPatrol({ root: scene, robot: new Group(), height: 2.25 });
  const parts = [];
  scene.traverse(m => {
    if (!m.isMesh) return;
    if (m.parent === patrol.bones.Wrist_R && m.name.startsWith('pasted__')) parts.push(shell(m, 'prop'));
    else if (/^(hand_|shou_xiabi_main_|qiang_)/.test(m.name) && /_(left|right)/.test(m.name))
      parts.push(shell(m, m.name.includes('_left') ? 'left' : 'right'));
  });
  for (const side of ['left','right','prop']) expect(parts.filter(p => p.side === side).length).toBeGreaterThan(5);

  const fps = 30, env = { halfW: 544 / (2 * 336 / 3.4) }, mat = new Matrix4(), point = new Vector3();
  let firstCheck = -1, lastCheck = -1, exit = 0;
  patrol.goto(7, 0, -.5); // Start in the preceding walk and let the normal action scheduler run.
  for (let frame = 0; frame < fps * 12; frame++) {
    const { label } = patrol.at(frame / fps, 1 / fps, env);
    if (label === 'check') { if (firstCheck < 0) firstCheck = frame; lastCheck = frame; }
    else if (lastCheck >= 0 && ++exit > fps / 2) break;
    for (const p of parts) {
      p.fromRest.multiplyMatrices(p.joint.matrixWorld, p.restInverse);
      p.toRest.copy(p.fromRest).invert();
      p.worldBox.copy(p.restBox).applyMatrix4(p.fromRest);
    }
    for (const a of parts) for (const b of parts) {
      if ((a.side === 'left') === (b.side === 'left') || !a.worldBox.intersectsBox(b.worldBox)) continue;
      mat.multiplyMatrices(b.toRest, a.fromRest);
      for (const sample of a.samples) {
        point.copy(sample).applyMatrix4(mat);
        if (b.restBox.containsPoint(point) && b.axes.every(inside => inside(point, .0025)))
          throw new Error(a.name + ' enters ' + b.name + ' at frame ' + frame + ' (' + label + ')');
      }
    }
  }
  expect(firstCheck).toBeGreaterThan(0);
  expect(lastCheck - firstCheck).toBeGreaterThan(fps * 3);
  expect(exit).toBeGreaterThanOrEqual(fps / 2);
});
