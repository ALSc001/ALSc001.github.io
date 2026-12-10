// 探685 behaviour on the real model: a port of the confirmed prototype 设计评审/robots/tan685.html.
// Same showreel loop (tilt, lookAround, peek, reach, wave, scoot, earFlick, explode, assemble -> land), same face
// expressions, eyes-then-head pointer follow, hover and click reactions. Per the confirmed design all springs are
// critically damped (no bounce at the target) and the reassembly eases out without overshoot.
// Mapping to the rig: head_down = head, L/R_ear_connect = ear paddles, chest doors slide (L/R_kaimen_down) and the
// camera (shexiang_dibu) comes out where the prototype popped its battery, the left arm (L_upperarm .. L_finger1/2)
// is the reaching / waving arm, the 40-joint LVDAI chains carry the track links, lvdai_lun* are the wheels.
// Rotations and moves are given in body space (x = robot's left, y = up, z = forward), like the prototype.
import * as THREE from 'three';

// Scout 2026-12-04: no taking apart in the loop or on click, everything ~35% faster, more looking up.
const TAKE_APART = false;
const SPEED = 1.35;
const HEAD_UP = 0.16;    // constant head lift (radians) on top of every pose
let ABD = 0.85;         // how far a raised arm swings out sideways (radians at full raise), to clear the scarf    // time scale against the prototype: durations, gaps and wiggles / SPEED, springs k * SPEED^2
const PROTO_H = 2.3;   // prototype robot height; distances below are scaled by realHeight / PROTO_H
const clamp = THREE.MathUtils.clamp;
const smoothstep = THREE.MathUtils.smoothstep;
const hold = (p, a, b, c, d) => smoothstep(p, a, b) - smoothstep(p, c, d);
const env = (p, a = 0.15, b = 0.2) => clamp(Math.min(p / a, (1 - p) / b), 0, 1);
const easeOut = x => 1 - Math.pow(1 - x, 3);

class Spring {   // critically damped: d = 2 sqrt(k)
  constructor(x = 0, k = 90) { k *= SPEED * SPEED; Object.assign(this, { x, v: 0, to: x, k, d: 2 * Math.sqrt(k) }); }
  step(dt) { for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.to - this.x) - this.d * this.v) * h; this.x += this.v * h; } return this.x; }
}

export function createAnim(V, opts = {}) {
  const { root, bones, camera, controls } = V;
  const canvasEl = opts.canvas || document.querySelector('canvas');
  root.updateMatrixWorld(true);
  const rootInv = root.matrixWorld.clone().invert();
  const bbox = new THREE.Box3();
  root.traverse(o => { if (o.isMesh && !/_fur/.test(o.name)) bbox.expandByObject(o, true); });
  const H = bbox.max.y - bbox.min.y, K = H / PROTO_H;

  // ---------- bones in body space ----------
  const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _e = new THREE.Euler();
  const B = {};
  function bi(n) {
    if (B[n]) return B[n];
    const b = bones[n]; if (!b) return null;
    const pw = new THREE.Matrix4().multiplyMatrices(rootInv, b.parent.matrixWorld);
    const pq = new THREE.Quaternion(), ps = new THREE.Vector3(); pw.decompose(new THREE.Vector3(), pq, ps);
    return B[n] = { b, q0: b.quaternion.clone(), p0: b.position.clone(), pq, pqi: pq.clone().invert(), s: ps.x };
  }
  const touched = new Set();
  function rotB(n, q) {        // body-space rotation about the bone's pivot, on top of rest (and earlier rotB calls)
    const i = bi(n); if (!i) return; touched.add(i);
    _q.copy(i.pqi).multiply(q).multiply(i.pq);
    i.b.quaternion.premultiply(_q);
  }
  const E = (x, y, z) => new THREE.Quaternion().setFromEuler(_e.set(x, y, z, 'YXZ'));
  const AX = (axis, a) => new THREE.Quaternion().setFromAxisAngle(axis, a);
  function moveB(n, d) {       // body-space translation (root units)
    const i = bi(n); if (!i) return; touched.add(i);
    i.b.position.add(_v.copy(d).applyQuaternion(i.pqi).multiplyScalar(1 / i.s));
  }
  function resetBones() { for (const i of touched) { i.b.quaternion.copy(i.q0); i.b.position.copy(i.p0); } }
  for (const n of ['head_down', 'L_ear_connect', 'R_ear_connect', 'L_upperarm_result_jnt', 'L_wrist_result_jnt', 'L_forearm_result_jnt',
    'L_finger1_top', 'L_finger2_top', 'shen_center', 'shen_top', 'L_kaimen_down', 'R_kaimen_down', 'shexiang_dibu_result_jnt']) bi(n);

  const wpos = n => bones[n].getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  // claw hinge: fingers open in the plane spanned by the forearm and the line between the two finger roots
  const fwdArm = wpos('L_wrist_result_jnt').sub(wpos('L_forearm_result_jnt')).normalize();
  const sep = wpos('L_finger2_top').sub(wpos('L_finger1_top')).normalize();
  const hinge = new THREE.Vector3().crossVectors(fwdArm, sep).normalize();
  const fwdArmR = wpos('R_wrist_result_jnt').sub(wpos('R_forearm_result_jnt')).normalize();
  const hingeR = new THREE.Vector3().crossVectors(fwdArmR, wpos('R_finger2_top').sub(wpos('R_finger1_top')).normalize()).normalize();
  const camFwd = new THREE.Vector3(0, 0, 1);
  // the rig is in centimetres: shen_center sits 101.16 cm above shen_dibu
  const CM = wpos('shen_center').distanceTo(wpos('shen_dibu')) / 101.16, DOOR = 15 * CM, CAM = 84 * CM;

  // ---------- tracks: each side is a parented chain of joints, one link per joint ----------
  // The joints' own axes are not consistent around the loop (some are flipped), so a link is not moved into its
  // neighbour's joint frame. Instead each joint keeps its rest offset O_i from a path frame G (position on the loop,
  // slope of the track segment as a rotation about the axle axis x), and only G slides along the loop.
  const XA = new THREE.Vector3(1, 0, 0);
  const _gp = new THREE.Vector3(), _gq = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1);
  const chains = [];
  for (const start of ['lvdai_jnt', 'joint21']) {
    const ch = []; let b = bones[start];
    while (b) { ch.push(b); b = b.children.find(c => c.isBone); }
    if (ch.length < 4) continue;
    const Wm = ch.map(j => new THREE.Matrix4().multiplyMatrices(rootInv, j.matrixWorld));
    let Pp = Wm.map(m => new THREE.Vector3().setFromMatrixPosition(m));
    // the last joint closes the loop on top of the first one; it is not a slot of its own
    if (Pp[Pp.length - 1].distanceTo(Pp[0]) < 0.3 * Pp[1].distanceTo(Pp[0])) Pp = Pp.slice(0, -1);
    const n = Pp.length;
    const ang = Pp.map((p, i) => { const q = Pp[(i + 1) % n]; return Math.atan2(-(q.y - p.y), q.z - p.z); });   // segment slope about +x
    const dAng = ang.map((a, i) => { let d = ang[(i + 1) % n] - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; });
    const G = (u, out) => { const k = Math.floor(u), f = u - k, i0 = ((k % n) + n) % n, i1 = (i0 + 1) % n;
      return out.compose(_gp.lerpVectors(Pp[i0], Pp[i1], f), _gq.setFromAxisAngle(XA, ang[i0] + dAng[i0] * f), _one); };
    const O = ch.map((j, i) => G(i, new THREE.Matrix4()).invert().multiply(Wm[i]));
    const P = new THREE.Matrix4().multiplyMatrices(rootInv, ch[0].parent.matrixWorld);
    let len = 0; for (let i = 0; i < n; i++) len += Pp[i].distanceTo(Pp[(i + 1) % n]);
    // sign: the lowest link must move backwards (-z) when the robot drives forwards
    let lo = 0; Pp.forEach((p, i) => { if (p.y < Pp[lo].y) lo = i; });
    const dir = Pp[(lo + 1) % n].z - Pp[lo].z < 0 ? 1 : -1;
    chains.push({ ch, n, G, O, P, pitch: len / n, dir, side: Math.sign(Pp[0].x) || 1, halfW: Math.abs(Pp[0].x) });
  }
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _pw = new THREE.Matrix4(), _s = new THREE.Vector3();
  function crawlTracks(d, turn = 0) {   // turn: body yaw in radians; turning left runs the left track back
    for (const c of chains) {
      const ds = d - c.side * turn * c.halfW;
      const s = ((ds * c.dir / c.pitch) % c.n + c.n) % c.n;
      _pw.copy(c.P);
      for (let i = 0; i < c.ch.length; i++) {
        c.G(i + s, _m).multiply(c.O[i]);                            // wanted joint frame, root space
        _m2.copy(_pw).invert().multiply(_m);                         // -> local to its parent joint
        _m2.decompose(c.ch[i].position, c.ch[i].quaternion, _s);
        _pw.copy(_m);
      }
    }
  }
  const wheels = [];
  root.traverse(o => {
    if (!o.isMesh || !/^lvdai_lun/.test(o.name)) return;
    o.geometry.computeBoundingBox();
    const cLocal = o.geometry.boundingBox.getCenter(new THREE.Vector3());
    const cParent = cLocal.clone().applyMatrix4(o.matrix);                  // wheel centre in its parent's space
    const pq = new THREE.Quaternion(); new THREE.Matrix4().multiplyMatrices(rootInv, o.parent.matrixWorld).decompose(new THREE.Vector3(), pq, new THREE.Vector3());
    const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(pq.clone().invert());
    const wb = new THREE.Box3().setFromObject(o, true).applyMatrix4(rootInv);
    const cx = (wb.min.x + wb.max.x) / 2;
    wheels.push({ o, c: cParent, axis, r: (wb.max.y - wb.min.y) / 2, side: Math.sign(cx) || 1, halfW: Math.abs(cx), p0: o.position.clone(), q0: o.quaternion.clone() });
  });
  function spinWheels(d, turn = 0) {
    for (const w of wheels) {
      const q = AX(w.axis, (d - w.side * turn * w.halfW) / w.r);
      w.o.quaternion.copy(q).multiply(w.q0);
      w.o.position.copy(w.p0).sub(w.c).applyQuaternion(q).add(w.c);
    }
  }

  // ---------- parts: layers, explode offsets ----------
  const layerOf = n => /^lvdai/.test(n) ? 0 : /^(head|Screen)/.test(n) ? 2 : /^shou/.test(n) ? 3 : /^shen_(toy|sidai|weijing)/.test(n) ? 4 : 1;
  const parts = [];
  root.traverse(o => { if (o.isMesh && !/_fur/.test(o.name)) parts.push(o); });
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const LIFT = [0, 0.55, 1.35, 0.75, 0.9].map(x => x * K), SPREAD = [0.35, 0.35, 0.3, 0.55, 0.6].map(x => x * K);
  const centerY = bbox.min.y + 1.0 * K;
  let headOff = null;
  for (const m of parts) {
    const u = m.userData; u.layer = layerOf(m.name);
    if (m.isSkinnedMesh) {
      m.frustumCulled = false;   // its cached bounds stay at the rest pose; crawled links were being culled
      // skinning ignores the mesh transform; re-bind against the home pose each frame so only the explode
      // offset (mesh transform relative to home) is added on top of the bones
      const homeL = m.matrix.clone(), hw = new THREE.Matrix4();
      m.updateMatrixWorld = function (force) {
        THREE.Mesh.prototype.updateMatrixWorld.call(this, force);
        this.bindMatrixInverse.copy(hw.multiplyMatrices(this.parent.matrixWorld, homeL)).invert();
      };
    }
    u.home = m.position.clone(); u.homeQ = m.quaternion.clone(); u.jit = rnd(); u.q = 0; u.from = 0;
    const wb = new THREE.Box3().setFromObject(m, true).applyMatrix4(rootInv); const wp = wb.getCenter(new THREE.Vector3());
    const radial = new THREE.Vector3(wp.x, 0, wp.z); if (radial.lengthSq() < 1e-4) radial.set(0, 0, 1); radial.normalize();
    let lift = LIFT[u.layer], spread = SPREAD[u.layer] * (0.6 + 0.8 * u.jit);
    if (u.layer === 0) { lift = 0; radial.set(Math.sign(wp.x) || 1, 0, 0); spread = (0.25 + Math.abs(wp.z) * 0.15 / K) * K; }
    const off = radial.multiplyScalar(spread); off.y = lift + (rnd() - 0.5) * 0.12 * K + (wp.y - centerY) * 0.25 * (u.layer ? 1 : 0);
    const sp = u.layer === 0 || u.layer === 2 ? 0 : 0.6;   // head parts lift as one unit so the face stays readable
    u.spin = new THREE.Vector3((rnd() - 0.5) * sp, (rnd() - 0.5) * sp, (rnd() - 0.5) * sp);
    u.offRoot = off; u.pivot = wp;
    if (u.layer === 2) { if (!headOff) headOff = off.clone(); }
  }
  for (const m of parts) {   // the head moves as one: every head part takes the same offset
    const u = m.userData; if (u.layer === 2 && headOff) u.offRoot = headOff;
    // offset and pivot expressed in the mesh's parent space
    const pinv = new THREE.Matrix4().multiplyMatrices(rootInv, m.parent.matrixWorld).invert();
    const a = u.pivot.clone().applyMatrix4(pinv), b = u.pivot.clone().add(u.offRoot).applyMatrix4(pinv);
    u.off = b.sub(a); u.pivotP = a;
    const pq = new THREE.Quaternion(); pinv.decompose(new THREE.Vector3(), pq, new THREE.Vector3()); u.pqP = pq;   // root -> parent rotation
  }
  const scarf = parts.find(m => /weijing/.test(m.name));

  // ---------- face on the Screen plane ----------
  const FC = 24, FR = 12, CW = 16, CH = 17;
  const faceCanvas = document.createElement('canvas'); faceCanvas.width = FC * CW; faceCanvas.height = FR * CH;
  const fg = faceCanvas.getContext('2d');
  const faceTex = new THREE.CanvasTexture(faceCanvas); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.flipY = false;
  root.traverse(o => { if (o.name === 'Screen' && o.isMesh) { o.material.emissiveMap = faceTex; o.material.emissive.set(0xffffff); o.material.emissiveIntensity = 1.25; o.material.needsUpdate = true; } });
  const face = { expr: 'normal', blink: 0 };
  function eyeCells(expr, cx, cy, side, t) {
    const c = [];
    const blk = (x0, x1, y0, y1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) c.push([x, y]); };
    switch (expr) {
      case 'happy': return [[cx - 2, cy + 1], [cx - 1, cy], [cx, cy - 1], [cx + 1, cy], [cx + 2, cy + 1]];
      case 'squint': blk(cx - 2, cx + 1, cy, cy); return c;
      case 'heart': {                                   // beats: big, small
        if (Math.floor(t * 2.6) % 2 === 0) return [[cx - 2, cy - 2], [cx - 1, cy - 2], [cx + 1, cy - 2], [cx + 2, cy - 2], [cx - 2, cy - 1], [cx - 1, cy - 1], [cx, cy - 1], [cx + 1, cy - 1], [cx + 2, cy - 1], [cx - 1, cy], [cx, cy], [cx + 1, cy], [cx, cy + 1]];
        return [[cx - 1, cy - 1], [cx + 1, cy - 1], [cx - 1, cy], [cx, cy], [cx + 1, cy], [cx, cy + 1]];
      }
      case 'wink': if (side > 0) return [[cx - 2, cy + 1], [cx - 1, cy], [cx, cy - 1], [cx + 1, cy], [cx + 2, cy + 1]]; return eyeCells('normal', cx, cy, side, t);
      case 'blush': return [[cx - 2, cy + 1], [cx - 1, cy], [cx, cy - 1], [cx + 1, cy], [cx + 2, cy + 1], [cx + 2 * side, cy + 3], [cx + 3 * side, cy + 3]];   // smiling, with cheek dots
      case 'wide':
        for (let x = cx - 2; x <= cx + 1; x++) for (let y = cy - 2; y <= cy + 1; y++)
          if (x === cx - 2 || x === cx + 1 || y === cy - 2 || y === cy + 1) c.push([x, y]);
        return c;
      case 'focus': { const s = side; return [[cx - 2 * s, cy - 2], [cx - s, cy - 1], [cx, cy], [cx - s, cy + 1], [cx - 2 * s, cy + 2]]; }
      case 'dizzy': {
        const gap = Math.floor(t * 14 * side) & 7; c.push([cx, cy]);
        for (let k = 0; k < 8; k++) if (k !== ((gap % 8) + 8) % 8) c.push([cx + Math.round(2 * Math.cos(k * Math.PI / 4)), cy + Math.round(2 * Math.sin(k * Math.PI / 4))]);
        return c;
      }
      case 'curious': if (side > 0) { blk(cx - 2, cx + 1, cy, cy); return c; }
      // falls through
      default: {
        const h = face.blink > 0.75 ? 0 : face.blink > 0.35 ? 1 : 2;   // rows shrink toward the middle
        if (h === 2) blk(cx - 1, cx + 1, cy - 1, cy + 1); else blk(cx - 1, cx + 1, cy, cy);
        return c;
      }
    }
  }
  let faceKey = '';
  function drawFace(t, ex, ey) {
    const lit = new Set();
    if (face.expr === 'loading') { for (let k = 0; k < 3; k++) if (Math.floor(t * 4) % 4 > k) lit.add(6 * FC + 8 + k * 4); }
    else for (const [cx, side] of [[7, -1], [16, 1]])
      for (const [x, y] of eyeCells(face.expr, cx + ex, 6 + ey, side, t)) if (x >= 0 && x < FC && y >= 0 && y < FR) lit.add(y * FC + x);
    const key = [...lit].sort((a, b) => a - b).join();
    if (key === faceKey) return; faceKey = key;
    fg.fillStyle = '#121828'; fg.fillRect(0, 0, faceCanvas.width, faceCanvas.height);
    for (let y = 0; y < FR; y++) for (let x = 0; x < FC; x++) {
      const on = lit.has(y * FC + x);
      fg.shadowBlur = on ? 14 : 0; fg.shadowColor = '#8fb6ff';
      fg.fillStyle = on ? '#ecf4ff' : '#1c2438';
      fg.beginPath(); fg.roundRect(x * CW + 2.5, y * CH + 2.5, CW - 5, CH - 5, 2); fg.fill();
    }
    fg.shadowBlur = 0; faceTex.needsUpdate = true;
  }

  // ---------- springs ----------
  const S = {
    eyeX: new Spring(0, 320), eyeY: new Spring(0, 320),               // eyes lead...
    yaw: new Spring(0, 55), pitch: new Spring(0, 55), roll: new Spring(0, 60),   // ...head follows
    ear: new Spring(-0.35, 140), squash: new Spring(0, 260), hop: new Spring(0, 160),
    drive: new Spring(0, 14), lean: new Spring(0, 120),
    armP: new Spring(-0.05, 70), armR: new Spring(0, 90), grip: new Spring(0.25, 200),
    armP2: new Spring(-0.05, 70), armR2: new Spring(0, 90), armY2: new Spring(0, 80), grip2: new Spring(0.25, 200),
    ext: new Spring(0, 150), armY: new Spring(0, 80), door: new Spring(0, 110), item: new Spring(0, 170),
    neckUp: new Spring(0, 160), neckFwd: new Spring(0, 120), turn: new Spring(0, 22), rock: new Spring(0, 150),
  };

  // ---------- behaviours (prototype timings) ----------
  let seed2 = 11; const rand = () => ((seed2 = (seed2 * 48271) % 2147483647) / 2147483647);
  let action = null, nextAction = 2.2, nextBlink = 1.2, blinkAt = -1, doubleBlink = false;
  let tiltSide = -1;
  let exprOverride = null, lastPointer = -10, hovering = false;
  let exploded = false, toggledAt = -10, landed = true;
  const DUR = 0.85, ASSEMBLE_END = 4 * 0.22 + 0.3 + DUR;
  const delayFor = (u, out) => (out ? (4 - u.layer) * 0.1 + u.jit * 0.35 : u.layer * 0.22 + u.jit * 0.3);
  // where the visitor is: the camera's direction from the head, in the robot's rest frame
  let camYaw = 0, camPitch = 0;
  const _cw = new THREE.Vector3(), _hw = new THREE.Vector3();
  function updateCam() {
    _cw.copy(camera.position).applyMatrix4(camera.parent ? camera.parent.matrixWorld : new THREE.Matrix4()).applyMatrix4(rootInv);
    bones.head_down.getWorldPosition(_hw).applyMatrix4(rootInv); _cw.sub(_hw);
    camYaw = clamp(Math.atan2(_cw.x, _cw.z), -1.2, 1.2); camPitch = clamp(-Math.atan2(_cw.y, Math.hypot(_cw.x, _cw.z)), -0.45, 0.25);
  }
  // turn body + head to face the visitor (k: 0..1 blend), eyes straight out of the screen
  function look(T, k = 1, body = 0.6) {
    if (k <= 0) return;
    T.turn = T.turn * (1 - k) + camYaw * body * k; T.yaw = T.yaw * (1 - k) + (camYaw * (1 - body)) * k;
    T.pitch = T.pitch * (1 - k) + (camPitch - 0.05) * k; T.eyeX = 0; T.eyeY = -clamp(T.pitch / 0.3, -1, 1) * k;
  }
  const ACTIONS = {
    // tilt alternates sides; every other one is a smile
    tilt: { dur: 1.9, start() { tiltSide = -tiltSide; }, run(p, T) { const e = env(p, 0.15, 0.25); look(T, e, 0.4); T.roll = 0.34 * tiltSide * e; T.ear = 0.15; T.pitch -= 0.12 * e; T.expr = tiltSide > 0 ? 'curious' : 'happy'; } },
    // head turns first, then the whole body swings round on its tracks to follow
    lookAround: { dur: 3.4, run(p, T) {
      // Notice each side with the eyes, then bring the head and tracks around to it.
      T.eyeX = -hold(p, 0, 0.04, 0.32, 0.39) + hold(p, 0.34, 0.40, 0.72, 0.80);
      const left = hold(p, 0.035, 0.14, 0.36, 0.51), right = hold(p, 0.38, 0.53, 0.76, 0.90);
      T.yaw = 0.4 * (right - left);
      T.turn = 0.42 * (hold(p, 0.45, 0.63, 0.78, 0.96) - hold(p, 0.10, 0.27, 0.42, 0.57));
      T.pitch = -0.10 - 0.20 * left - 0.05 * right; T.neckUp = 0.05 * (left + right);
      const notice = smoothstep(p, 0.76, 0.9);
      if (notice > 0) { look(T, notice, 0.5); T.expr = p < 0.86 ? 'wide' : 'happy'; T.ear += 0.45 * notice; T.neckUp += 0.06 * notice; }
    } },
    // curious peer: lean in, stretch the neck up and forward, tilt one way then the other
    curious: { dur: 2.6, start() { S.ear.v += 10 * SPEED; }, run(p, T) { const e = env(p, 0.2, 0.2);
      T.lean = 0.1 * e; T.neckUp = 0.12 * e; T.neckFwd = 0.08 * e; T.roll = (p < 0.5 ? 0.3 : -0.25) * e; T.pitch = -0.08;
      T.expr = p < 0.25 ? 'wide' : 'curious'; T.ear = -0.35 + 0.35 * e; T.armP = -0.05 - 0.25 * e; T.armP2 = -0.05 - 0.25 * e; T.grip = 0.25 + 0.2 * e; T.grip2 = 0.25 + 0.2 * e; } },
    // startle: jolt back, duck the head into the scarf, then slowly peek out and look around
    startle: { dur: 3.0, start() { S.lean.v -= 2.5 * SPEED; S.neckUp.v -= 1.2 * SPEED; S.ear.v -= 25 * SPEED; }, run(p, T) {
      if (p < 0.12) { T.expr = 'wide'; T.neckUp = -0.18; T.lean = -0.1; T.drive = -0.1; T.pitch = 0.1; T.ear = -0.9; }
      else if (p < 0.5) { T.expr = 'squint'; T.neckUp = -0.18; T.lean = -0.05; T.drive = -0.1; T.pitch = 0.05; T.eyeY = -0.5; T.ear = -0.9; }
      else if (p < 0.85) { T.neckUp = -0.07; T.drive = -0.05; T.eyeY = -0.4; T.eyeX = p < 0.67 ? -1 : 1; T.yaw = p < 0.67 ? -0.2 : 0.2; T.ear = -0.6; }
    } },
    // hold the claw up in front of its eyes and turn it over
    inspect: { dur: 2.8, run(p, T, t) { const e = env(p, 0.18, 0.2);
      T.armP = -0.05 - 1.0 * e; T.armY = 0.05 * e; T.grip = p < 0.6 ? 0.1 : 0.4; T.armR = 0.15 * Math.sin(t * 5 * SPEED) * e;
      T.armP2 = -0.05 - 0.35 * e; T.grip2 = 0.4 * e + 0.1;
      T.yaw = 0.45 * e; T.pitch = -0.08; T.roll = 0.2 * Math.sin(t * 3 * SPEED) * e; T.neckFwd = 0.06 * e; T.neckUp = 0.05 * e; T.lean = 0.05 * e;
      T.expr = p < 0.7 ? 'focus' : 'happy'; } },
    // shy: head down, sway side to side, fidget with the claw
    shy: { dur: 2.6, run(p, T, t) { const e = env(p, 0.2, 0.25);
      if (p < 0.3) { look(T, env(p / 0.3, 0.3, 0), 0.4); T.expr = 'wide'; T.ear = 0.15; return; }   // catches your eye...
      look(T, 0.35 * e, 0.4); T.yaw -= 0.35 * e; T.pitch = -0.02; T.neckUp = 0.05 * e;   // ...and looks away T.rock = 0.07 * Math.sin(t * 5 * SPEED) * e; T.roll = 0.18 * e; T.eyeY = 0.2 * e;
      T.grip = 0.25 + 0.15 * Math.sin(t * 9 * SPEED) * e; T.armP2 = -0.05 - 0.3 * e; T.armY2 = 0.25 * e; T.grip2 = 0.25 - 0.15 * Math.sin(t * 9 * SPEED) * e; T.armP = -0.05 - 0.3 * e; T.armY = -0.15 * e; T.expr = 'blush'; } },
    reach: { dur: 2.3, run(p, T) {
      const out = p < 0.62; T.ext = out ? 1 : 0; T.armP = (out ? -0.55 : -0.05) + T.pitch * 0.4; T.armY = out ? 0.55 : 0; T.armR = 0;
      T.grip = p < 0.38 ? 0.55 : p < 0.62 ? -0.02 : 0.25; T.expr = p < 0.38 ? 'focus' : p < 0.62 ? 'wide' : 'happy';
    } },
    peek: { dur: 3.4, start() { S.ear.v += 12 * SPEED; }, run(p, T) {   // chest doors open, the camera comes out, it looks down at it
      T.door = p < 0.78 ? 1.45 : 0; T.item = p > 0.16 && p < 0.72 ? 1 : 0;
      T.pitch = p > 0.12 && p < 0.75 ? 0.26 : T.pitch; T.yaw = p > 0.12 && p < 0.75 ? 0.08 : T.yaw;
      T.eyeX = 0.15; T.eyeY = p > 0.12 && p < 0.75 ? 1 : 0;
      T.expr = p < 0.22 ? 'normal' : p < 0.38 ? 'wide' : p < 0.8 ? 'happy' : null; T.ear = p > 0.3 && p < 0.75 ? 0.25 : T.ear;
    } },
    wave: { dur: 2.2, run(p, T, t) { const e = env(p, 0.15, 0.2); T.armP = -0.05 - 1.25 * e; T.ext = 0.35 * e; T.armR = 0.35 * Math.sin(t * 11 * SPEED) * e; T.grip = 0.25 + 0.3 * Math.sin(t * 22 * SPEED) * e; T.expr = 'happy'; T.roll = -0.12 * e; T.pitch = -0.3 * e; T.armP2 = -0.05 - 0.3 * e; } },
    scoot: { dur: 2.6, run(p, T) { T.drive = p < 0.5 ? 0.4 : 0; T.expr = p < 0.5 ? 'squint' : null; const w = Math.sin(p * Math.PI * 5) * env(p, 0.1, 0.2); T.armP = -0.05 - 0.18 * Math.max(0, w); T.armP2 = -0.05 - 0.18 * Math.max(0, -w); } },
    lookUp: { dur: 2.2, run(p, T) { const e = env(p, 0.25, 0.25); T.neckUp = 0.13 * e; T.armP = -0.05 - 0.55 * e; T.armP2 = -0.05 - 0.55 * e; T.grip = 0.25 + 0.25 * e; T.grip2 = 0.25 + 0.25 * e; T.lean = -0.04 * e; T.pitch = -0.1 - 0.5 * e; T.yaw = 0.15 * e; T.eyeY = -0.6 * e; T.ear = -0.35 + 0.3 * e; T.expr = p > 0.3 && p < 0.75 ? 'wide' : 'normal'; } },
    // greet: roll up toward the visitor, head tilted, smiling, waving
    greet: { dur: 2.8, run(p, T) {
      const attention = hold(p, 0, 0.10, 0.78, 0.98), raised = hold(p, 0.10, 0.31, 0.68, 0.94);
      look(T, attention, 0.7); T.ear += 0.43 * attention; T.neckUp = 0.06 * attention;
      T.drive = 0.30 * hold(p, 0.055, 0.34, 0.67, 0.95);
      // The shoulder raises the claw, which sweeps out and back once, then settles before lowering.
      T.armP = -0.05 - 1.20 * raised; T.ext = 0.30 * raised;
      T.armR = 0.42 * hold(p, 0.23, 0.35, 0.39, 0.51) - 0.27 * hold(p, 0.39, 0.51, 0.56, 0.69);
      T.grip = 0.25 + 0.18 * raised; T.armP2 -= 0.22 * hold(p, 0.14, 0.34, 0.63, 0.86);
      T.roll = 0.22 * raised; T.pitch -= 0.09 * attention; T.expr = p > 0.62 && p < 0.80 ? 'wink' : 'happy';
    } },
    // happy wiggle: swivel left-right on the tracks, head counter-tilting
    wiggle: { dur: 2.2, start() { S.ear.v += 12 * SPEED; }, run(p, T, t) { const e = env(p, 0.15, 0.2), w = Math.sin(t * 7 * SPEED) * e;
      T.turn = 0.28 * w; T.roll = -0.22 * w; T.rock = 0.04 * w; T.pitch = -0.15 * e; T.ear = -0.35 + 0.3 * w; T.armP = -0.05 - 0.3 * Math.max(0, w) - 0.1 * e; T.armP2 = -0.05 - 0.3 * Math.max(0, -w) - 0.1 * e; T.grip = 0.25 + 0.2 * w; T.grip2 = 0.25 - 0.2 * w; T.expr = 'happy'; } },
    // roam: drive out on a curve looking where it goes, swing back, return
    roam: { dur: 3.6, run(p, T) {
      const out = hold(p, 0.045, 0.28, 0.39, 0.60), back = hold(p, 0.39, 0.60, 0.72, 0.97);
      T.drive = 0.5 * out + 0.2 * back;
      T.turn = 0.35 * out - 0.25 * back;
      T.yaw = 0.25 * hold(p, 0.02, 0.15, 0.33, 0.44) - 0.3 * hold(p, 0.34, 0.48, 0.71, 0.87);
      T.eyeX = hold(p, 0, 0.05, 0.30, 0.37) - hold(p, 0.31, 0.39, 0.66, 0.75); T.roll = 0.1 * back;
      T.pitch = -0.12; const w = Math.sin(p * Math.PI * 6) * env(p, 0.1, 0.2); T.armP = -0.05 - 0.18 * Math.max(0, w); T.armP2 = -0.05 - 0.18 * Math.max(0, -w); } },
    // love: turn to the visitor, roll up close, lean in with heart eyes and a little clap, back off happy
    love: { dur: 3.6, start() { S.ear.v += 14 * SPEED; }, run(p, T, t) { const e = env(p, 0.15, 0.2), near = env(p, 0.22, 0.3);
      look(T, env(p, 0.1, 0.12), 0.75);
      T.drive = p < 0.7 ? 0.38 : 0; T.neckFwd = 0.1 * near; T.neckUp = 0.07 * near; T.lean += 0.06 * near;
      T.roll = 0.16 * Math.sin(t * 4 * SPEED) * near; T.ear = -0.35 + 0.35 * e + 0.2 * Math.sin(t * 10 * SPEED) * near;
      T.armP = -0.05 - 0.55 * e; T.armP2 = -0.05 - 0.55 * e; T.armY = 0.2 * e; T.armY2 = 0.2 * e;
      const clap = p > 0.3 && p < 0.7 ? Math.sin(t * 16 * SPEED) : 0; T.grip = 0.3 + 0.25 * clap; T.grip2 = 0.3 + 0.25 * clap;
      T.expr = p < 0.2 ? 'wide' : p < 0.75 ? 'heart' : 'happy'; } },
    earFlick: { dur: 0.6, start() { S.ear.v += 16 * SPEED; }, run() {} },
    squint: { dur: 1.3, run(p, T) { T.expr = 'squint'; } },
    pet: { dur: 1.6, start() { S.ear.v += 20 * SPEED; S.hop.v += 1.4 * SPEED; S.squash.v -= 1.2 * SPEED; }, run(p, T, t) { T.expr = 'happy'; T.roll = 0.16 * Math.sin(t * 13 * SPEED) * env(p, 0.05, 0.4); T.pitch = -0.4; const e = env(p, 0.1, 0.3); T.armP = -0.05 - 0.4 * e; T.armP2 = -0.05 - 0.4 * e; T.grip = 0.5; T.grip2 = 0.5; } },
    antic: { dur: 0.4, start() { S.squash.to = -0.09; }, run(p, T, t) { T.expr = 'focus'; T.roll = 0.06 * Math.sin(t * 60 * SPEED); }, end(t) { S.squash.to = 0; S.squash.v += 2.2 * SPEED; doToggle(t); } },
    land: { dur: 2.4, start() { S.squash.v -= 2.6 * SPEED; S.ear.v += 22 * SPEED; S.roll.v += 5 * SPEED; }, run(p, T, t) { T.expr = p < 0.55 ? 'dizzy' : 'happy'; T.roll = p < 0.55 ? 0.12 * Math.sin(t * 9 * SPEED) : 0; T.ear = p < 0.55 ? -0.9 : 0.1; } },
  };
  for (const a of Object.values(ACTIONS)) a.dur /= SPEED;
  const LOOP = [['greet', 0.4], ['tilt', 0.4], ['curious', 0.4], ['roam', 0.4], ['lookAround', 0.4], ['wiggle', 0.4], ['peek', 0.4], ['tilt', 0.4],
    ['inspect', 0.4], ['scoot', 0.4], ['love', 0.4], ['lookUp', 0.4], ['shy', 0.4], ['earFlick', 0.3]].concat(TAKE_APART ? [['explode', 2.6], ['assemble', ASSEMBLE_END + 2.4 + 0.9]] : []);
  const stepLen = ([name, gap]) => (ACTIONS[name]?.dur || 0) + gap / SPEED;
  const PERIOD = LOOP.reduce((a, s) => a + stepLen(s), 0);
  let loopOn = true, loopIdx = 0, loopNext = 1.2, cycleStart = 1.2;
  const cyc = (rate, t) => (loopOn ? Math.sin(2 * Math.PI * Math.max(1, Math.round(rate * PERIOD / (2 * Math.PI))) * (t - cycleStart) / PERIOD) : Math.sin(rate * t));
  const IDLE = ['greet', 'love', 'tilt', 'curious', 'roam', 'lookAround', 'wiggle', 'scoot', 'greet', 'inspect', 'peek', 'lookUp', 'tilt', 'shy'];
  function play(name, t) { if (action && ACTIONS[action.name].end) ACTIONS[action.name].end(t); action = { name, t0: t }; ACTIONS[name].start?.(t); }
  function doToggle(now) { exploded = !exploded; toggledAt = now; landed = exploded; for (const m of parts) m.userData.from = m.userData.q; }
  function toggle(now) { if (exploded) doToggle(now); else if (!action || action.name !== 'antic') play('antic', now); }

  // ---------- pointer ----------
  const ndc = new THREE.Vector2(), ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3();
  const pickable = parts.filter(m => m.name !== 'Screen');
  let clock = 0, hasPosed = false;
  const toNdc = e => { const r = canvasEl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; };
  function pickPart(x, y) { ray.setFromCamera(new THREE.Vector2(x, y), camera); return ray.intersectObjects(pickable, false)[0]?.object; }
  function pointerAt(x, y, t) {
    ndc.set(x, y); lastPointer = t;
    const over = !!pickPart(x, y);
    if (over && !hovering && !exploded && !action) { S.ear.v += 10 * SPEED; exprOverride = { expr: 'wide', until: t + 0.45 }; }
    hovering = over;
  }
  function clickAt(x, y, t) {
    const m = pickPart(x, y); if (!m) return;
    const busy = action && action.name === 'antic';
    if (!exploded && landed && !busy && m.userData.layer === 2) play('pet', t);
    else if (!exploded && landed && !busy && /kaimen|shexiang/.test(m.name)) play('peek', t);
    else if (!exploded && landed && !busy && /^shou.*left/.test(m.name)) play('reach', t);
    else if (TAKE_APART) toggle(t);
    else if (!busy) play('lookUp', t);
  }
  if (canvasEl && opts.pointer !== false) {
    canvasEl.addEventListener('pointermove', e => pointerAt(...toNdc(e), clock));
    let down = null;
    canvasEl.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
    canvasEl.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; clickAt(...toNdc(e), clock); });
  }
  const headW = new THREE.Vector3(), tmp = new THREE.Vector3();
  function pointerAngles() {
    camera.getWorldDirection(tmp); bones.head_down.getWorldPosition(headW);
    plane.setFromNormalAndCoplanarPoint(tmp.clone().negate(), headW.clone().addScaledVector(tmp, -2.2 * K));
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    const d = hit.applyMatrix4(rootInv).sub(headW.clone().applyMatrix4(rootInv));
    return [clamp(Math.atan2(d.x, d.z), -0.9, 0.9), clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.6, 0.35)];
  }

  // ---------- frame ----------
  const baseTarget = controls.target.clone(), baseZoom = camera.zoom;
  const rootP0 = root.position.clone(), rootC = bbox.getCenter(new THREE.Vector3()).applyMatrix4(rootInv), _yA = new THREE.Vector3(0, 1, 0), _qTurn = new THREE.Quaternion(), groundY = bbox.min.y - root.position.y;
  function frame(t, dt) {
    clock = t; hasPosed = true;
    updateCam();
    const T = { yaw: cyc(0.45, t) * 0.25 + camYaw * 0.3, pitch: -0.1 + cyc(0.33, t) * 0.07, roll: 0, ear: -0.35, eyeX: null, eyeY: 0,
      armP: -0.05, armR: 0, grip: 0.25 + cyc(1.6, t) * 0.12, armP2: -0.05 + cyc(0.7, t) * 0.04, armR2: 0, armY2: 0, grip2: 0.25 - cyc(1.6, t) * 0.12, neckUp: 0.015 * cyc(0.9, t), neckFwd: 0, turn: 0, rock: 0, lean: 0, drive: 0, expr: 'normal', ext: 0, armY: 0, door: 0, item: 0 };
    const attentive = t - lastPointer < 2.5;
    if (attentive) { const a = pointerAngles(); if (a) { [T.yaw, T.pitch] = a; T.ear = -0.1; if (Math.abs(a[0]) > 0.5) { T.turn = (a[0] - Math.sign(a[0]) * 0.5) * 1.2; T.yaw = a[0] - T.turn; } } }
    if (action) {
      const A = ACTIONS[action.name], p = (t - action.t0) / A.dur;
      if (p >= 1) { A.end?.(t); action = null; }
      else if (!(attentive && ['lookAround', 'tilt', 'squint'].includes(action.name))) { const keep = T.expr; A.run(p, T, t); if (T.expr == null) T.expr = keep; }
    } else if (loopOn) {
      const [name] = LOOP[loopIdx];
      const ready = name === 'assemble' ? exploded : !exploded && landed;
      if (t >= loopNext && ready) {
        const base = t - loopNext < 0.25 ? loopNext : t;
        if (loopIdx === 0) { cycleStart = base; seed2 = 11; nextBlink = base + 1.2; tiltSide = -1; }   // blinks repeat each cycle
        if (name === 'explode' || name === 'assemble') toggle(t); else play(name, t);
        loopNext = base + stepLen(LOOP[loopIdx]); loopIdx = (loopIdx + 1) % LOOP.length;
      }
    } else if (!exploded && landed && t > nextAction) {
      let name = IDLE[Math.floor(rand() * IDLE.length)];
      if (attentive && ['lookAround', 'scoot'].includes(name)) name = 'tilt';
      play(name, t); nextAction = t + ACTIONS[name].dur + 1.2 + rand() * 2.2;
    }
    if (!exploded && !landed && t - toggledAt > ASSEMBLE_END) { landed = true; play('land', t); nextAction = t + 4; }
    if (exploded) { T.expr = 'loading'; T.ear = -1.0; T.roll = 0.05 * Math.sin(t * 1.7); }
    if (exprOverride && t < exprOverride.until && T.expr === 'normal') T.expr = exprOverride.expr;
    if (exploded && t - toggledAt > 6 && t - lastPointer > 3 && (!loopOn || LOOP[loopIdx][0] !== 'assemble')) toggle(t);

    if (t > nextBlink) { blinkAt = t; doubleBlink = rand() < 0.3; nextBlink = t + 2 + rand() * 3; }
    const bt = t - blinkAt;
    face.blink = bt < 0.14 ? Math.sin(bt / 0.14 * Math.PI) : doubleBlink && bt > 0.2 && bt < 0.34 ? Math.sin((bt - 0.2) / 0.14 * Math.PI) : 0;
    face.expr = T.expr;

    S.eyeX.to = T.eyeX ?? clamp(T.yaw / 0.6, -1, 1); S.eyeY.to = T.eyeY + clamp(T.pitch / 0.3, -1, 1);
    S.yaw.to = T.yaw; S.pitch.to = T.pitch; S.roll.to = T.roll; S.ear.to = T.ear;
    S.armP2.to = T.armP2; S.armR2.to = T.armR2; S.armY2.to = T.armY2; S.grip2.to = T.grip2;
    S.drive.to = T.drive; S.armP.to = T.armP; S.armR.to = T.armR; S.grip.to = T.grip; S.hop.to = 0;
    S.ext.to = T.ext; S.armY.to = T.armY; S.door.to = T.door; S.item.to = T.item;
    const acceleration = S.drive.k * (T.drive - S.drive.x) - S.drive.d * S.drive.v;
    S.lean.to = T.lean - clamp(acceleration * 0.025, -0.085, 0.085);
    S.neckUp.to = T.neckUp; S.neckFwd.to = T.neckFwd; S.turn.to = T.turn; S.rock.to = T.rock;
    for (const s of Object.values(S)) s.step(dt);

    applyPose(t,dt);
  }
  function applyPose(t,dt) {
    // ---- apply to the rig ----
    resetBones();
    const breath = Math.sin(t * 2.2) * 0.006;
    // The body shell (shen_main) follows shen_center while its frame (shen_hujia) and lower front panel follow the
    // chassis, so bending shen_center or sliding shen_top makes the body cut through its own frame. Lean and rock
    // tip the whole robot on its tracks instead (below); squash and breathing go to the neck only.
    // the modelled head rests with its screen tipped down: carry it ~9 degrees higher in every pose
    rotB('head_down', E(S.pitch.x - HEAD_UP, S.yaw.x, S.roll.x));
    // neck: up to +14 cm up, -18 cm down into the scarf; the head trails the body's lean a little
    moveB('head_down', new THREE.Vector3(0, Math.max(0, S.hop.x) * 0.12 * K + (S.squash.x * 0.6 + breath) * K * 0.5 + clamp(S.neckUp.x + 0.15 * Math.abs(S.roll.x), -0.18, 0.16), clamp(S.neckFwd.x, -0.05, 0.12)));
    rotB('head_down', E(-S.lean.x * 0.5, 0, -S.rock.x * 0.6));
    const ear = S.ear.x + 0.35;
    rotB('L_ear_connect', E(ear, 0, 0)); rotB('R_ear_connect', E(ear, 0, 0));
    const abd = a => ABD * clamp(-(a + 0.05) / 1.25, 0, 1);   // lift the arm out sideways as it rises: clears the scarf
    // arms never swing back/down past rest (not even when the head nods): the claws sit just above the tracks
    const aP = Math.min(S.armP.x, -0.05), aP2 = Math.min(S.armP2.x, -0.05);
    rotB('L_upperarm_result_jnt', E(Math.min(0, aP + 0.05 + S.pitch.x * 0.4), S.yaw.x * 0.3 + S.armY.x, S.armR.x + abd(aP)));
    rotB('R_upperarm_result_jnt', E(Math.min(0, aP2 + 0.05 + S.pitch.x * 0.4), -(-S.yaw.x * 0.3 + S.armY2.x), -(S.armR2.x + abd(aP2))));
    rotB('R_finger1_top', AX(hingeR, -(S.grip2.x - 0.25)));
    rotB('R_finger2_top', AX(hingeR, S.grip2.x - 0.25));
    const ext = Math.max(-0.05, S.ext.x);
    // the real arm has no sliding sleeve: keep the prototype's telescoping to a small push that stays joined
    moveB('L_wrist_result_jnt', fwdArm.clone().multiplyScalar(ext * 0.06));
    rotB('L_finger1_top', AX(hinge, -(S.grip.x - 0.25)));
    rotB('L_finger2_top', AX(hinge, S.grip.x - 0.25));
    const door = clamp(S.door.x / 1.45, 0, 1.1), it = Math.max(0, S.item.x);
    moveB('L_kaimen_down', new THREE.Vector3(door * DOOR, 0, 0));          // rig range: 15 cm each side
    moveB('R_kaimen_down', new THREE.Vector3(-door * DOOR, 0, 0));
    moveB('shexiang_dibu_result_jnt', camFwd.clone().multiplyScalar(it * CAM)); // rig range: 84 cm out
    // the camera only turns once it is clear of the chest opening
    const free = THREE.MathUtils.smoothstep(it, 0.75, 1);
    rotB('shexiang_dibu_result_jnt', E((-0.15 + S.pitch.x * 0.5) * free, S.yaw.x * free, Math.sin(t * 7) * 0.08 * free));
    // turning in place about the robot's centre; driving goes along the way it faces
    // lean (forward/back) and rock (side to side) tip the whole robot about the middle of its track footprint
    root.quaternion.copy(_qTurn.setFromAxisAngle(_yA, S.turn.x)).multiply(E(S.lean.x * 0.6, 0, S.rock.x * 0.6));
    const pivot = _v.set(rootC.x, groundY, rootC.z), moved = pivot.clone().applyQuaternion(root.quaternion);
    root.position.copy(rootP0).add(pivot.sub(moved)).add(new THREE.Vector3(0, 0, S.drive.x * K).applyAxisAngle(_yA, S.turn.x));
    const trackTravel = S.drive.x * K;
    crawlTracks(trackTravel, S.turn.x); spinWheels(trackTravel, S.turn.x);
    drawFace(t, Math.round(S.eyeX.x * 3.2), Math.round(S.eyeY.x * 2.2));

    // ---- explode / assemble ----
    if (TAKE_APART) {
    const since = t - toggledAt;
    for (const m of parts) {
      const u = m.userData;
      const p = clamp((since - delayFor(u, exploded)) / DUR, 0, 1);
      u.q = u.from + ((exploded ? 1 : 0) - u.from) * easeOut(p);
      const q = u.q, bob = Math.sin(t * 1.3 + u.jit * 6.28) * 0.025 * K * Math.max(q, 0);
      const arc = exploded ? 0 : Math.sin(Math.PI * clamp(q, 0, 1)) * 0.12 * K;
      if (/^lvdai_lun/.test(m.name)) { m.position.addScaledVector(u.off, q); continue; }   // wheels already posed by spinWheels
      const rq = AX(_v.set(1, 0, 0), u.spin.x * q).multiply(AX(new THREE.Vector3(0, 1, 0), u.spin.y * q)).multiply(AX(new THREE.Vector3(0, 0, 1), u.spin.z * q));
      const rqP = u.pqP.clone().multiply(rq).multiply(u.pqP.clone().invert());   // body-space spin in parent space
      m.quaternion.copy(rqP).multiply(u.homeQ);
      m.position.copy(u.home).sub(u.pivotP).applyQuaternion(rqP).add(u.pivotP).addScaledVector(u.off, q);
      const up = new THREE.Vector3(0, bob + arc, 0).applyQuaternion(u.pqP); m.position.add(up);
    }
    }
    if (scarf && opts.fur) for (const s of opts.fur.shells) { s.position.copy(scarf.position); s.quaternion.copy(scarf.quaternion); }
    if (opts.cloth) opts.cloth.step(dt);
    const avg = clamp(parts[parts.length - 1].userData.q, 0, 1);
    controls.target.copy(baseTarget).add(new THREE.Vector3(0, avg * 0.55 * K, 0).applyMatrix4(new THREE.Matrix4().extractRotation(root.matrixWorld)));
    camera.zoom = baseZoom / (1 + avg * 0.45); camera.updateProjectionMatrix();
  }

  let last = null, manual = false;
  return {
    period: PERIOD,
    tick(now) {
      if (manual) return;
      const elapsed = last === null ? 0 : clamp((now - last) / 1000, 0, 0.10);
      last = now;
      if (hasPosed && elapsed === 0) return;
      frame(hasPosed ? clock + elapsed : Math.min(now / 1000, loopNext), Math.min(elapsed, 0.05));
    },
    pauseClock() { last = null; },
    manual(on) { manual = on; last = null; },
    renderAt(t, dt = 1 / 24) { last = null; frame(t, dt); },
    startLoop(t) { loopOn = true; loopIdx = 0; loopNext = cycleStart = t; },
    setLoop(on) { loopOn = on; },
    toggle(t) { toggle(t ?? clock); },
    play(name, t) { play(name, t ?? clock); nextAction = (t ?? clock) + ACTIONS[name].dur + 1.5; },
    pointer: pointerAt, click: clickAt,
    dur: n => ACTIONS[n].dur,
    setAbd(v) { ABD = v; },
    debugPose(rot = {}, mov = {}) { resetBones(); for (const [n, e] of Object.entries(rot)) rotB(n, E(...e)); for (const [n, v] of Object.entries(mov)) moveB(n, new THREE.Vector3(...v)); },
    debugCrawl(d) { crawlTracks(d); spinWheels(d); }, chains,
    get state() { return { t: clock, action: action?.name, exploded, loopIdx, pitch: S.pitch.x, camPitch, camYaw }; },
    moviePose() {
      return [clock,loopIdx,loopNext,cycleStart,action?.name ?? null,action?.t0 ?? 0,
        tiltSide,seed2,nextBlink,blinkAt,doubleBlink,face.expr,face.blink,
        ...Object.values(S).flatMap(s=>[s.x,s.v])];
    },
    resumeMoviePose(row,steps,dt) {
      const [time,idx,next,cycle,name,t0,side,seed,blink,at,double,expr,lid,...spring]=row;
      clock=time; hasPosed=true; last=null; loopOn=true; loopIdx=idx; loopNext=next; cycleStart=cycle;
      action=name?{name,t0}:null; tiltSide=side; seed2=seed; nextBlink=blink; blinkAt=at;
      doubleBlink=double; face.expr=expr; face.blink=lid;
      Object.values(S).forEach((s,i)=>{s.x=spring[2*i];s.v=spring[2*i+1]});
      opts.cloth?.reset(); applyPose(time,0);
      for(let i=1;i<=steps;i++)frame(time+i*dt,dt);
    },
  };
}
