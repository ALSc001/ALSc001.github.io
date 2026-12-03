// Real-time scarf cloth for 探685.
// The scarf (13.8k verts, plus the fur shells that share its geometry) is driven by a coarse particle lattice:
//  - particles = centroids of the scarf vertices in voxel cells (~0.1 model units), linked to neighbours by
//    distance constraints, so the thick fur scarf behaves like a soft, slightly springy body;
//  - each particle is pulled toward its rest place on the body (shen_top). The collar holds firmly and only
//    jiggles; the hanging tail is held more loosely the further down it is, so it swings with drives, turns
//    and tilts and settles back without overshooting much;
//  - gravity acts only on the difference between the body's current tilt and its rest tilt (the modelled drape
//    already includes gravity), so a tilted robot lets the tail keep hanging straight down;
//  - arms, claws, head, camera, doors and the body are oriented-box colliders taken from their own meshes, so
//    the scarf is pushed aside instead of being cut. Particle/collider pairs that already overlap at rest are ignored.
// Vertices follow the particles with smooth weights; normals are kept from rest (fur grows along them).
import * as THREE from 'three';

export function createCloth(root, scarf, o = {}) {
  const P = Object.assign({
    cell: 0.1,          // lattice spacing, model units
    hold: 0.15,         // pull toward rest per substep at the collar
    holdTip: 0.002,     // ... at the tip of the tail
    collarY: 1.85,      // root-space height where the tail leaves the collar
    damping: 0.985,
    iters: 4,
    link: 1.3,          // neighbour links reach this many cells (lower = bends more easily)
    stiff: 0.6,         // fraction of each link error fixed per iteration
    h: 1 / 120,         // fixed substep
    gravity: 9.8 * 1.2, // model units are roughly decimetres-ish; tuned by eye
    radius: 0.045,      // particle padding against colliders
    maxDev: 0.7,        // furthest a particle may stray from rest
  }, o);
  root.updateMatrixWorld(true);
  // the viewer may scale the model: lengths above are in root units, the solver runs in world units
  const RS = new THREE.Vector3().setFromMatrixScale(root.matrixWorld).x;
  for (const k of ['cell', 'radius', 'maxDev', 'gravity']) P[k] *= RS;
  // the packed GLB stores positions quantized and interleaved: unpack once into a plain float buffer we can rewrite
  const geo = scarf.geometry, src = geo.attributes.position, n = src.count;
  const P0 = new Float32Array(n * 3);                        // rest, mesh local
  for (let i = 0; i < n; i++) { P0[i * 3] = src.getX(i); P0[i * 3 + 1] = src.getY(i); P0[i * 3 + 2] = src.getZ(i); }
  const pos = new THREE.BufferAttribute(P0.slice(), 3); pos.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', pos);
  const M0 = scarf.matrixWorld.clone(), rootInv = root.matrixWorld.clone().invert();
  const v = new THREE.Vector3(), w = new THREE.Vector3();

  // ---- particles: voxel centroids, in world space at rest ----
  const cells = new Map(), C = P.cell, key = (a, b, c) => (a + 512) * 1048576 + (b + 512) * 1024 + (c + 512);
  const W0 = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    v.fromArray(P0, i * 3).applyMatrix4(M0); v.toArray(W0, i * 3);
    const k = key(Math.floor(v.x / C), Math.floor(v.y / C), Math.floor(v.z / C));
    let c = cells.get(k); if (!c) cells.set(k, c = { s: new THREE.Vector3(), n: 0, verts: [] });
    c.s.add(v); c.n++; c.verts.push(i);
  }
  const list = [...cells.values()].filter(c => c.n >= 3);
  const N = list.length;
  const R = new Float32Array(N * 3);                          // rest world
  list.forEach((c, i) => c.s.multiplyScalar(1 / c.n).toArray(R, i * 3));
  const RL = new Float32Array(N * 3);                         // rest in scarf-mesh local (targets follow the mesh)
  const M0i = M0.clone().invert();
  for (let i = 0; i < N; i++) v.fromArray(R, i * 3).applyMatrix4(M0i).toArray(RL, i * 3);
  // hold strength: firm on the collar, loosening down the tail
  const hold = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const y = v.fromArray(R, i * 3).applyMatrix4(rootInv).y;
    const f = THREE.MathUtils.smoothstep(P.collarY - y, 0, 0.55);   // 0 at collar, 1 at the tip
    hold[i] = P.hold * Math.pow(P.holdTip / P.hold, f);
  }
  // ---- constraints: neighbours within 1.8 cells ----
  const grid = new Map(); for (let i = 0; i < N; i++) { const k = key(...[0, 1, 2].map(d => Math.floor(R[i * 3 + d] / C))); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const near = (x, y, z, rr, fn) => { const cx = Math.floor(x / C), cy = Math.floor(y / C), cz = Math.floor(z / C), s = Math.ceil(rr / C);
    for (let a = -s; a <= s; a++) for (let b = -s; b <= s; b++) for (let c = -s; c <= s; c++) { const L = grid.get(key(cx + a, cy + b, cz + c)); if (L) for (const j of L) { const d = Math.hypot(x - R[j * 3], y - R[j * 3 + 1], z - R[j * 3 + 2]); if (d < rr) fn(j, d); } } };
  const cons = [];
  for (let i = 0; i < N; i++) near(R[i * 3], R[i * 3 + 1], R[i * 3 + 2], P.link * C, (j, d) => { if (j > i) cons.push(i, j, d); });
  const CA = new Float32Array(cons);

  // ---- vertex weights: up to 4 particles, gaussian falloff ----
  const VI = new Int32Array(n * 4), VW = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const cand = []; near(W0[i * 3], W0[i * 3 + 1], W0[i * 3 + 2], 1.6 * C, (j, d) => cand.push([j, d]));
    if (!cand.length) near(W0[i * 3], W0[i * 3 + 1], W0[i * 3 + 2], 4 * C, (j, d) => cand.push([j, d]));
    cand.sort((a, b) => a[1] - b[1]); let s = 0;
    for (let k = 0; k < 4 && k < cand.length; k++) { const ww = Math.exp(-((cand[k][1] / C) ** 2) * 1.5); VI[i * 4 + k] = cand[k][0]; VW[i * 4 + k] = ww; s += ww; }
    for (let k = 0; k < 4; k++) VW[i * 4 + k] /= s || 1;
  }

  // ---- colliders: oriented boxes in each part's bone (or own) frame ----
  const COL = o.colliders || /^(shou_(top_main|down_main|hand)|head_top_1|head_boxtop|shen_(main|downmain|hujia|toy|kaimen)|shexiang_(main|eyeinside|waikuang))/;
  const colliders = [];
  root.traverse(m => {
    if (!m.isMesh || !COL.test(m.name) || /_fur/.test(m.name)) return;
    let frame = m;
    if (m.isSkinnedMesh) { const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, cnt = {};
      for (let i = 0; i < si.count; i += 7) { let bk = 0, bw = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > bw) { bw = sw.getComponent(i, k); bk = si.getComponent(i, k); } cnt[bk] = (cnt[bk] || 0) + 1; }
      frame = m.skeleton.bones[+Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0]]; }
    const Fi = frame.matrixWorld.clone().invert(), box = new THREE.Box3(), cnt = m.geometry.attributes.position.count;
    for (let i = 0; i < cnt; i += 2) { m.getVertexPosition(i, w); w.applyMatrix4(m.matrixWorld).applyMatrix4(Fi); box.expandByPoint(w); }
    const c = box.getCenter(new THREE.Vector3()), hs = box.getSize(new THREE.Vector3()).multiplyScalar(0.5 * 0.92);
    colliders.push({ name: m.name, frame, c, hs, inv: new THREE.Matrix4(), mw: new THREE.Matrix4(), skip: new Uint8Array(N), sc: 1, ctr: new THREE.Vector3(), rad: 0 });
  });
  const updateColliders = () => { for (const k of colliders) { k.mw.copy(k.frame.matrixWorld); k.inv.copy(k.mw).invert();
    const e = k.mw.elements; k.sc = Math.hypot(e[0], e[1], e[2]); k.ctr.copy(k.c).applyMatrix4(k.mw); k.rad = k.hs.length() * k.sc + P.radius; } };
  // inside test in the collider frame; returns true and moves the point out along the shallowest face
  const L = new THREE.Vector3();
  function push(k, p) {
    L.copy(p).applyMatrix4(k.inv).sub(k.c); const r = P.radius / k.sc;
    const dx = k.hs.x + r - Math.abs(L.x), dy = k.hs.y + r - Math.abs(L.y), dz = k.hs.z + r - Math.abs(L.z);
    if (dx <= 0 || dy <= 0 || dz <= 0) return false;
    if (dx < dy && dx < dz) L.x += Math.sign(L.x || 1) * dx; else if (dy < dz) L.y += Math.sign(L.y || 1) * dy; else L.z += Math.sign(L.z || 1) * dz;
    p.copy(L.add(k.c)).applyMatrix4(k.mw); return true;
  }
  updateColliders();
  const tp = new THREE.Vector3();
  for (const k of colliders) for (let i = 0; i < N; i++) { tp.fromArray(R, i * 3); if (tp.distanceTo(k.ctr) < k.rad && push(k, tp.clone())) k.skip[i] = 1; }

  // ---- state ----
  const X = Float32Array.from(R), X1 = Float32Array.from(R), T = Float32Array.from(R);
  const q0 = new THREE.Quaternion(); M0.decompose(new THREE.Vector3(), q0, new THREE.Vector3());
  const q = new THREE.Quaternion(), g = new THREE.Vector3(), mw = new THREE.Matrix4(), mwi = new THREE.Matrix4();
  let acc = 0, first = true, enabled = true;
  scarf.frustumCulled = false;

  function substep(h) {
    const gx = g.x * h * h, gy = g.y * h * h, gz = g.z * h * h;
    for (let i = 0; i < N; i++) {
      const a = i * 3;
      for (let d = 0; d < 3; d++) { const x = X[a + d], vel = (x - X1[a + d]) * P.damping; X1[a + d] = x; X[a + d] = x + vel; }
      X[a] += gx; X[a + 1] += gy; X[a + 2] += gz;
    }
    for (let it = 0; it < P.iters; it++) {
      for (let c = 0; c < CA.length; c += 3) {
        const i = CA[c] * 3, j = CA[c + 1] * 3, r0 = CA[c + 2];
        const dx = X[j] - X[i], dy = X[j + 1] - X[i + 1], dz = X[j + 2] - X[i + 2], d = Math.hypot(dx, dy, dz) || 1e-9;
        const k = 0.5 * (d - r0) / d * P.stiff;
        X[i] += dx * k; X[i + 1] += dy * k; X[i + 2] += dz * k; X[j] -= dx * k; X[j + 1] -= dy * k; X[j + 2] -= dz * k;
      }
      for (let i = 0; i < N; i++) { const a = i * 3, s = 1 - Math.pow(1 - hold[i], 1 / P.iters);
        for (let d = 0; d < 3; d++) X[a + d] += (T[a + d] - X[a + d]) * s; }
    }
    for (let i = 0; i < N; i++) {
      const a = i * 3; tp.fromArray(X, a);
      for (const k of colliders) if (!k.skip[i] && tp.distanceToSquared(k.ctr) < k.rad * k.rad) push(k, tp);
      const dx = tp.x - T[a], dy = tp.y - T[a + 1], dz = tp.z - T[a + 2], dd = Math.hypot(dx, dy, dz);
      if (dd > P.maxDev) tp.set(T[a] + dx * P.maxDev / dd, T[a + 1] + dy * P.maxDev / dd, T[a + 2] + dz * P.maxDev / dd);
      tp.toArray(X, a);
    }
  }

  function step(dt) {
    if (!enabled) return;
    root.updateMatrixWorld(true);
    mw.copy(scarf.matrixWorld); mwi.copy(mw).invert();
    for (let i = 0; i < N; i++) v.fromArray(RL, i * 3).applyMatrix4(mw).toArray(T, i * 3);
    if (first) { X.set(T); X1.set(T); first = false; }
    // gravity on the change of tilt only
    mw.decompose(w, q, v); q.multiply(q0.clone().invert());
    g.set(0, -1, 0).sub(v.set(0, -1, 0).applyQuaternion(q)).multiplyScalar(P.gravity);
    updateColliders();
    acc = Math.min(acc + dt, 0.1);
    while (acc >= P.h) { substep(P.h); acc -= P.h; }
    // vertices: rest + weighted particle offsets, brought into mesh space
    const D = new Float32Array(N * 3), e = mwi.elements;
    for (let i = 0; i < N; i++) { const a = i * 3, x = X[a] - T[a], y = X[a + 1] - T[a + 1], z = X[a + 2] - T[a + 2];
      D[a] = e[0] * x + e[4] * y + e[8] * z; D[a + 1] = e[1] * x + e[5] * y + e[9] * z; D[a + 2] = e[2] * x + e[6] * y + e[10] * z; }
    const out = pos.array;
    for (let i = 0; i < n; i++) { const a = i * 3, b = i * 4; let x = P0[a], y = P0[a + 1], z = P0[a + 2];
      for (let k = 0; k < 4; k++) { const ww = VW[b + k]; if (!ww) continue; const p = VI[b + k] * 3; x += D[p] * ww; y += D[p + 1] * ww; z += D[p + 2] * ww; }
      out[a] = x; out[a + 1] = y; out[a + 2] = z; }
    pos.needsUpdate = true;
  }
  function contacts() { const r = {}; const p = new THREE.Vector3(); for (let i = 0; i < N; i++) { p.fromArray(X, i * 3); for (const k of colliders) if (!k.skip[i]) { L.copy(p).applyMatrix4(k.inv).sub(k.c); const rr = 1.2 * P.radius / k.sc;
      if (Math.abs(L.x) < k.hs.x + rr && Math.abs(L.y) < k.hs.y + rr && Math.abs(L.z) < k.hs.z + rr) r[k.name] = (r[k.name] || 0) + 1; } } return r; }
  function reset() { first = true; acc = 0; }
  return { step, reset, contacts, particles: N, constraints: CA.length / 3, colliders, params: P,
    set enabled(on) { enabled = on; if (!on) { pos.array.set(P0); pos.needsUpdate = true; reset(); } }, get enabled() { return enabled; },
    debug() { let m = 0, tail = 0, col = 0; for (let i = 0; i < N; i++) { const a = i * 3, d = Math.hypot(X[a] - T[a], X[a + 1] - T[a + 1], X[a + 2] - T[a + 2]) / RS; m = Math.max(m, d); if (hold[i] < P.hold * 0.1) tail = Math.max(tail, d); else col = Math.max(col, d); } return { N, maxDev: m, tail, col }; } };
}
