// 侦 F1160 behaviour on the real rig (AdvancedSkeleton deformation bones, rest pose = shot frame 280, rifle in both hands).
// Every frame starts from the rest pose and is built in this order:
//   feet (planted on the ground, stepping by a planner) -> pelvis bob/sway/turn -> spine lean and chest twist ->
//   rifle (a carry pose or aimed at a target) -> two-bone IK puts both hands on the rifle -> head look -> leg IK to the feet.
// The body travels along the direction it faces, in its own ground frame. On the page only x is shown (orthographic
// camera), so a planted foot keeps its screen position exactly: no sliding, whatever the speed or turn.
// The laser leaves the real muzzle along the real barrel (both read from the rifle meshes at rest).
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
const Y = V(0, 1, 0);
const rotY = (v, a) => v.clone().applyAxisAngle(Y, a);
const arc0 = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const dirOf = (theta, pitch) => V(Math.sin(theta) * Math.cos(pitch), Math.sin(pitch), Math.cos(theta) * Math.cos(pitch));
class Spring {
  constructor(x = 0, k = 60) { this.x = x; this.v = 0; this.to = x; this.k = k; this.d = 2 * Math.sqrt(k); }
  step(dt) { for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.to - this.x) - this.d * this.v) * h; this.x += this.v * h; } return this.x; }
}
class Spring3 {
  constructor(v, k) { this.s = [new Spring(v.x, k), new Spring(v.y, k), new Spring(v.z, k)]; }
  set(v) { this.s[0].to = v.x; this.s[1].to = v.y; this.s[2].to = v.z; }
  step(dt) { return V(this.s[0].step(dt), this.s[1].step(dt), this.s[2].step(dt)); }
}

// card: walk under one of the cards above the strip, then jump and touch it (skipped when the page has none there)
export const LOOP = [
  { kind: 'walk', to: 0.6 }, { kind: 'guard', dur: 3.6 }, { kind: 'scan', dur: 5.2 },
  { kind: 'walk', card: true }, { kind: 'jump' },
  { kind: 'walk', inward: 0.5, sneak: true }, { kind: 'kneel', dur: 5.4 },
  { kind: 'walk', to: 0.05 }, { kind: 'check', dur: 3.4 },
  { kind: 'walk', to: 0.45 }, { kind: 'squat', dur: 4.6 },
  { kind: 'walk', to: -0.3 }, { kind: 'port', dur: 3.4 }, { kind: 'scan', dur: 5.2 },
];

// root: the glTF scene; robot: the group the page moves (its +Z faces the viewer, +Y up); height: robot height in page units
export function createPatrol({ root, robot, height = 1.95 }) {
  const B = {}; root.traverse(o => { if (o.isBone) B[o.name] = o; });
  const need = ['Root_M', 'Spine1_M', 'Chest_M', 'Neck_M', 'Head_M', 'Shoulder_R', 'Elbow_R', 'Wrist_R', 'Shoulder_L', 'Elbow_L', 'Wrist_L',
    'Hip_R', 'Knee_R', 'Ankle_R', 'Hip_L', 'Knee_L', 'Ankle_L'];
  for (const n of need) if (!B[n]) throw new Error('F1160 rig: missing bone ' + n);
  // fit: feet on y = 0, height -> page units
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(V());
  const s = height / size.y; root.scale.multiplyScalar(s); root.position.set(-(box.min.x + box.max.x) / 2 * s, -box.min.y * s, -(box.min.z + box.max.z) / 2 * s);
  robot.position.set(0, robot.position.y, 0); robot.rotation.set(0, 0, 0);
  robot.add(root); robot.updateMatrixWorld(true);
  const bones = Object.values(B);
  const rest = new Map(bones.map(b => [b, { q: b.quaternion.clone(), p: b.position.clone() }]));
  const K = height / 2.25;   // the numbers below were measured on a 2.25-unit robot

  const toRobot = o => robot.worldToLocal(o.getWorldPosition(V()));
  const restW = {}; for (const n of [...need, 'Toes_R', 'Toes_L', 'ToesEnd_R', 'ToesEnd_L']) if (B[n]) restW[n] = toRobot(B[n]);
  const rq = () => robot.getWorldQuaternion(new THREE.Quaternion());   // robot turn in the world, parents included
  const wq = b => rq().invert().multiply(b.getWorldQuaternion(new THREE.Quaternion()));   // robot-space rotation
  const restChestQ = wq(B.Chest_M);
  // level head: rest head rotated so its top (Head -> HeadEnd) points up, tipped forward a touch
  const headUp0 = B.HeadEnd_M ? toRobot(B.HeadEnd_M).sub(restW.Head_M).normalize() : Y.clone();
  const headLevelQ = arc0(headUp0, V(0, 1, 0.12).normalize()).multiply(wq(B.Head_M));

  // ---- rifle geometry at rest: barrel axis (principal axis of the rifle's vertices) and the muzzle at its far end ----
  const pts = [];
  B.Wrist_R.traverse(o => {
    if (!o.isMesh) return;
    const pa = o.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / 4000)), v = V();
    for (let i = 0; i < pa.count; i += st) pts.push(robot.worldToLocal(o.localToWorld(v.fromBufferAttribute(pa, i))));
  });
  const cen = pts.reduce((a, p) => a.add(p), V()).divideScalar(pts.length || 1);
  let axis = V(1, 0, 0);
  if (pts.length) {
    const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const p of pts) { const d = [p.x - cen.x, p.y - cen.y, p.z - cen.z]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] += d[i] * d[j]; }
    for (let it = 0; it < 30; it++) { const a = axis; axis = V(C[0] * a.x + C[1] * a.y + C[2] * a.z, C[3] * a.x + C[4] * a.y + C[5] * a.z, C[6] * a.x + C[7] * a.y + C[8] * a.z).normalize(); }
  }
  const handR0 = restW.Wrist_R.clone(), handL0 = restW.Wrist_L.clone();
  if (axis.dot(cen.clone().sub(handR0)) < 0) axis.negate();   // point from the grip toward the muzzle
  let pmax = -1e9; for (const p of pts) pmax = Math.max(pmax, p.clone().sub(cen).dot(axis));
  const tip = pts.filter(p => p.clone().sub(cen).dot(axis) > pmax - 0.012 * height);
  const muzzle0 = tip.length ? tip.reduce((a, p) => a.add(p), V()).divideScalar(tip.length) : cen.clone().addScaledVector(axis, 0.4 * K);
  const b0 = axis.clone();                                          // barrel direction at rest
  const t0 = Y.clone().addScaledVector(b0, -b0.y).normalize();      // the rifle's "up" at rest
  const frameQ = (D, T) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(D, T, D.clone().cross(T)));
  const rifleQ0inv = frameQ(b0, t0).invert();
  // the shot's left hand rests behind the rifle; put its palm on the handguard instead, under the barrel
  const palmB = ['Cup_L', 'MiddleFinger1_L', 'IndexFinger1_L', 'RingFinger1_L'].filter(n => B[n]).map(n => toRobot(B[n]));
  const palm0 = palmB.length ? palmB.reduce((a, p) => a.add(p), V()).divideScalar(palmB.length) : handL0.clone();
  // foregrip: on the rifle's axis (through its centre), part way from the grip to the muzzle, just under the barrel
  const sGrip = handR0.clone().sub(cen).dot(b0);
  const foregrip0 = cen.clone().addScaledVector(b0, sGrip + 0.5 * (pmax - sGrip)).addScaledVector(t0, -0.03 * K);
  const offL = foregrip0.clone().sub(palm0.clone().sub(handL0)).sub(handR0);   // left wrist, relative to the right, rifle frame at rest
  const wristRQ0 = wq(B.Wrist_R), wristLQ0 = wq(B.Wrist_L);
  // muzzle and barrel in the right wrist's own space: the laser follows the rifle exactly as drawn
  const muzzleInWrist = B.Wrist_R.worldToLocal(robot.localToWorld(muzzle0.clone()));
  const barrelInWrist = b0.clone().applyQuaternion(wristRQ0.clone().invert());

  // carry poses, in the rest chest frame: grip position (right hand) and barrel direction
  const th0 = Math.atan2(b0.x, b0.z);
  const POSE = {
    ready: { G: handR0.clone(), D: b0.clone() },
    // low ready (patrol carry): stock in the shoulder pocket, muzzle down ~25 deg so the arms stay close to the body
    low: { G: handR0.clone().add(V(0.0, -0.03, -0.04).multiplyScalar(K)), D: dirOf(th0 - 0.12, Math.asin(b0.y) - 0.36) },
    aim: { G: restW.Shoulder_R.clone().add(V(0.08, -0.15, 0.24).multiplyScalar(K)), D: dirOf(0.38, 0) },         // stock in the shoulder
    kneel: { G: restW.Shoulder_R.clone().add(V(0.08, -0.16, 0.24).multiplyScalar(K)), D: dirOf(0.38, -0.12) },
    port: { G: handR0.clone().add(V(0.05, -0.12, -0.06).multiplyScalar(K)), D: dirOf(th0 + 0.05, 0.6) },       // port arms: across the chest, muzzle up-left
    check: { G: handR0.clone().add(V(0.0, 0.04, 0.02).multiplyScalar(K)), D: dirOf(0.75, 0.15), roll: 0.85 },   // tilted to look into the receiver
    present: { G: V(restW.Root_M.x, 1.38 * K, restW.Root_M.z + 0.55 * K), D: V(0.05, 1, 0.14).normalize() },
  };
  const armR = restW.Shoulder_R.distanceTo(restW.Elbow_R) + restW.Elbow_R.distanceTo(restW.Wrist_R);
  const armL = restW.Shoulder_L.distanceTo(restW.Elbow_L) + restW.Elbow_L.distanceTo(restW.Wrist_L);
  const AIM_TH = 0.38, TARGET_Z = 3.2;   // horizontal angle of the barrel, robot space, when aiming from the shoulder

  // ---- bone helpers (robot space) ----
  const _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
  function rotW(b, qRobot) {   // rotate bone b by qRobot (a rotation expressed in robot space), about its own origin
    const qw = rq().multiply(qRobot).multiply(rq().invert());
    b.parent.getWorldQuaternion(_p); _q.copy(_p).invert().multiply(qw).multiply(_p);
    b.quaternion.premultiply(_q); b.updateMatrixWorld(true);
  }
  function setW(b, qRobot) {   // give bone b this robot-space rotation
    const qw = rq().multiply(qRobot);
    b.parent.getWorldQuaternion(_p); b.quaternion.copy(_p.invert().multiply(qw)); b.updateMatrixWorld(true);
  }
  function moveW(b, dRobot) {  // translate bone b by dRobot (robot space)
    const dw = dRobot.clone().applyQuaternion(rq());
    const inv = new THREE.Matrix4().copy(b.parent.matrixWorld).invert();
    const o = V().applyMatrix4(inv), d = dw.applyMatrix4(inv).sub(o);
    b.position.add(d); b.updateMatrixWorld(true);
  }
  const arc = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
  const eul = (x, y, z, o = 'XYZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o));
  // two-bone IK: upper/lower/end bones; bends in the plane the limb already bends in (rest pose), or toward `pole`
  function ik2(up, lo, end, T, pole) {
    const A = toRobot(up), Bp = toRobot(lo), C = toRobot(end);
    const l1 = A.distanceTo(Bp), l2 = Bp.distanceTo(C);
    const dir = T.clone().sub(A); const d0 = dir.length(); dir.normalize();
    const dd = clamp(d0, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
    let pl = pole ? pole.clone() : Bp.clone().sub(A);
    pl.addScaledVector(dir, -pl.dot(dir)); if (pl.lengthSq() < 1e-10) pl = V(0, 0, 1); pl.normalize();
    const a = Math.acos(clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1));
    const E = A.clone().addScaledVector(dir, l1 * Math.cos(a)).addScaledVector(pl, l1 * Math.sin(a));
    rotW(up, arc(Bp.clone().sub(A), E.clone().sub(A)));
    const B2 = toRobot(lo), C2 = toRobot(end);
    rotW(lo, arc(C2.clone().sub(B2), A.clone().addScaledVector(dir, dd).sub(B2)));
    return d0 / (l1 + l2);
  }

  // ---- legs and feet ----
  const SIDES = [['R', -1], ['L', 1]];
  const thigh = restW.Hip_R.distanceTo(restW.Knee_R), shin = restW.Knee_R.distanceTo(restW.Ankle_R);
  const ankleH = (restW.Ankle_R.y + restW.Ankle_L.y) / 2;
  const LTOE = 0.12 * K, LHEEL = 0.06 * K, footLen = 0.2 * K;
  const TOEOFF = Math.atan2(LTOE, (restW.Ankle_R.y + restW.Ankle_L.y) / 2);   // heel-up angle that puts the ankle highest
  const hipY0 = (restW.Hip_L.y + restW.Hip_R.y) / 2, kneeR = 0.03 * height;
  const kneelDrop = Math.max(0, hipY0 - (thigh * 0.97 + kneeR));
  // stance height from the leg length. The rest pose is the shot's combat crouch (knees ~40 deg); people stand with the
  // knees nearly straight and walk with ~5 deg at heel strike and ~15-20 deg at mid-stance. So the hips rise to put
  // hip-to-ankle at 98.5% of the leg standing (knee ~20 deg) and 99% walking; a leg is never stretched past 99.7%.
  const legL = thigh + shin, STAND_R = 0.985, WALK_R = 0.99, REACH_R = 0.997;
  const standLift = ankleH + STAND_R * legL - hipY0;
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
  const stanceOff = { R: V(restW.Hip_R.x - 0.01 * K, 0, restW.Root_M.z), L: V(restW.Hip_L.x + 0.01 * K, 0, restW.Root_M.z) };
  const footFix = {}, ankleQ0 = {};
  for (const [sd, sg] of SIDES) {
    const a = restW['Ankle_' + sd], e = restW['ToesEnd_' + sd] || restW['Toes_' + sd] || a.clone().add(V(0, 0, 1));
    footFix[sd] = new THREE.Quaternion().setFromAxisAngle(Y, -Math.atan2(e.x - a.x, e.z - a.z) + sg * 0.1);   // rest foot -> straight ahead, toes a little out
    ankleQ0[sd] = wq(B['Ankle_' + sd]);
  }
  // take a knee: the right foot steps back and rolls up over its toes so the knee lands under the hip; the left foot
  // steps forward so its shin stands upright. The spots are solved from the leg lengths, so nothing slides.
  const TUCK = 1.25;
  const kneelOff = (() => {
    const hipK = V(0, hipY0 - kneelDrop, restW.Root_M.z - 0.04 * K), kneeZ = hipK.z - 0.05 * K;
    const ankY = ankleH * Math.cos(TUCK) + LTOE * Math.sin(TUCK);
    const ankZ = kneeZ - Math.sqrt(Math.max(0, shin * shin - (ankY - kneeR) ** 2));
    const zR = ankZ - LTOE - (ankleH * Math.sin(TUCK) - LTOE * Math.cos(TUCK));
    const zL = hipK.z + Math.sqrt(Math.max(0, thigh * thigh - (hipK.y - (ankleH + shin * 0.98)) ** 2));
    return { R: V(stanceOff.R.x, 0, zR), L: V(stanceOff.L.x + 0.02 * K, 0, zL) };
  })();
  // squat: feet a little wider, toes out; hips sink down and back, knees track over the toes
  const squatOff = { R: V(stanceOff.R.x * 1.6, 0, stanceOff.R.z), L: V(stanceOff.L.x * 1.6, 0, stanceOff.L.z) };
  const SQ_DROP = 0.4 * K;

  // walking: one cycle = two steps; each foot swings for SW of the cycle
  const CYCLE = 1.2, SW = 0.42, VWALK = 1.3 * K, BOB = 0.032 * K;   // bob: peak to peak, ~1.4% of the height (people ~3%)
  const SWING0 = { R: 0, L: 0.5 };

  // ---- state ----
  const S = { yaw: new Spring(1.0, 9), v: new Spring(0, 14), twist: new Spring(0, 30), crouch: new Spring(0.01 * K, 18), lift: new Spring(1, 14), kneel: new Spring(0, 12),
    shift: new Spring(0, 10), roll: new Spring(0, 24), lhW: new Spring(0, 30), hy: new Spring(0, 40), hp: new Spring(0, 40), laser: new Spring(0, 22),
    squat: new Spring(0, 9), reach: new Spring(0, 16), hitch: new Spring(0, 30),
    G: new Spring3(POSE.low.G, 20), D: new Spring3(POSE.low.D, 22) };
  let bx = 0, bz = 0, dirSign = 1, phase = 0, walking = false, step = 0, stepT0 = 0, salute = -10, lastT = null;
  let feet = null, cardSel = null, jump = null, cardTurn = 0, lastSettled = true, sneakFor = null, sneakGoal = 0, stanceYaw = null, lastDy = 0;
  const lastMuzzleL = muzzle0.clone();
  const api = { x: 0, halfW: 3, label: 'walk', target: null, muzzle: V(), aimDir: V(), laser: 0, locked: false, touch: null };

  const ground = () => V(bx, 0, bz);
  const spot = (sd, yaw, off = stanceOff) => ground().add(rotY(off[sd], yaw));
  function placeFeet() { const y = S.yaw.x; feet = {}; for (const [sd] of SIDES) feet[sd] = { p: spot(sd, y), yaw: y, sw: null }; }

  // jump and touch a card: turn to face out, crouch (anticipation), drive up off the toes, hang at the top with the free
  // hand on the card's lower edge, land toes first and take it in the knees (deeper for a higher jump), stand back up
  const GJ = 16 * K, T_ANT = 0.5, T_PUSH = 0.14, T_LAND = 0.22, T_REC = 0.85, DJ = 0.3 * K;
  function jumpFrame(t, c, ci, pose) {
    pose.facing = 0.35 * dirSign; pose.rifle = 'low'; pose.headY = 0; pose.headP = 0.05;
    const J = { air: 0, drop: 0.01 * K, lean: 0, pitch: 0, tuck: 0, reachW: 0, hand: V(), touchNow: false, busy: false, done: false };
    if (!jump) jump = {};
    if (jump.ts == null) {
      if (!c) { J.done = true; return J; }
      const still = !feet.R.sw && !feet.L.sw && Math.abs(S.yaw.x - pose.facing) < 0.06 && S.v.x < 0.03 * K;
      if (!still) return J;
      // plan from where the body stands: the touch point above the left shoulder, and the height that puts the hand there
      const sh = restW.Shoulder_L, yw = robot.rotation.y, zs = sh.z + 0.12 * K;
      const shW = robot.localToWorld(sh.clone());
      const wx = clamp(shW.x, c.x0 + 0.12, c.x1 - 0.12);
      const a = (wx - robot.position.x - zs * Math.sin(yw)) / Math.cos(yw);
      const ly = robot.worldToLocal(V(wx, c.y, 0)).y;
      const reach = 0.95 * armL, d = Math.hypot(a - sh.x, zs - sh.z);
      const need = ly - sh.y - standLift - Math.sqrt(Math.max(0, reach * reach - d * d));
      Object.assign(jump, { ts: t, H: clamp(need, 0.2 * K, 1.9 * K), ok: need <= 1.9 * K, hand: V(a, ly, zs), world: V(wx, c.y, 0), card: ci });
      jump.T = 2 * Math.sqrt(2 * jump.H / GJ);
      jump.DL = (0.14 + 0.1 * jump.H / (1.2 * K)) * K;
    }
    const { H, T, DL } = jump, u = t - jump.ts, t2 = T_ANT + T_PUSH, t3 = t2 + T, t4 = t3 + T_LAND, t5 = t4 + T_REC;
    J.busy = true; J.hand = jump.hand; J.world = jump.world; J.card = jump.card;
    pose.headP = u < t3 ? -0.3 : 0.1 * (1 - smooth((u - t3) / T_REC));
    if (u < T_ANT) {                                   // anticipation: sink, lean in
      const w = smooth(u / T_ANT); J.drop = lerp(0.01 * K, DJ, w); J.lean = 0.22 * w;
    } else if (u < t2) {                               // drive: legs extend, heels come up
      const w = smooth((u - T_ANT) / T_PUSH); J.drop = lerp(DJ, -0.03 * K, w); J.pitch = 0.55 * w; J.lean = 0.22 * (1 - w);
    } else if (u < t3) {                               // flight: a parabola; knees tuck a little at the top
      const f = (u - t2) / T; J.air = 4 * H * f * (1 - f); J.drop = -0.03 * K; J.pitch = lerp(0.55, 0.3, f);
      J.tuck = 0.1 * K * Math.sin(Math.PI * f); J.lean = -0.04;
      J.touchNow = jump.ok && f >= 0.5 && !jump.touched;
      if (J.touchNow) jump.touched = true;
    } else if (u < t4) {                               // landing: toes first, then the knees give
      const w = (u - t3) / T_LAND; J.drop = lerp(-0.03 * K, DL, 1 - (1 - w) * (1 - w)); J.pitch = 0.3 * (1 - smooth(w / 0.35)); J.lean = 0.16 * w;
    } else {                                           // recover
      const w = smooth((u - t4) / T_REC); J.drop = lerp(DL, 0.01 * K, w); J.lean = 0.16 * (1 - w);
      if (u >= t5) J.done = true;
    }
    // the free hand: off the rifle as the legs drive, up through the flight, back on the rifle after the landing
    J.reachW = u < T_ANT - 0.05 ? 0 : u < t2 + 0.3 * T ? smooth((u - T_ANT + 0.05) / (T_PUSH + 0.3 * T + 0.05)) : u < t2 + 0.8 * T ? 1 : 1 - smooth((u - t2 - 0.8 * T) / (0.2 * T + T_LAND + 0.35));
    return J;
  }

  function frame(t, dt, env = {}) {
    const halfW = env.halfW ?? api.halfW;
    for (const [b, r] of rest) { b.quaternion.copy(r.q); b.position.copy(r.p); }
    if (!feet) placeFeet();

    // ---- what to do now ----
    const saluting = t - salute < 2.2, locking = !saluting && env.lockTarget;
    const pose = { rifle: 'low', target: null, facing: null, crouch: 0.01, kneel: false, squat: false, shift: 0, roll: 0, lh: null, headY: null, headP: null,
      walk: false, sneak: false, feet: null, reach: null, hitch: 0, lean: 0 };
    const cards = env.cards || [];
    const lim = Math.max(0, halfW - 0.7);
    api.touch = null;
    let label, J = null;
    if (saluting) {
      label = 'salute'; const q = (t - salute) / 2.2;
      pose.rifle = q < 0.8 ? 'present' : 'low'; pose.facing = 0.2 * dirSign; pose.headY = 0; pose.headP = q > 0.25 && q < 0.6 ? 0.22 : 0;
    } else if (locking) {
      label = 'lock'; pose.rifle = 'aim'; pose.target = env.lockTarget.clone(); pose.crouch = 0.03;
    } else {
      let st = LOOP[step];
      // the card steps need a card above the strip, within reach of the walkway
      const reachable = cards.map((c, i) => [c, i]).filter(([c]) => c.x1 > -lim + 0.2 && c.x0 < lim - 0.2);
      if ((st.card || st.kind === 'jump') && !reachable.length && !jump) { step = (step + (st.card ? 2 : 1)) % LOOP.length; stepT0 = t; st = LOOP[step]; }
      label = st.sneak ? 'sneak' : st.kind;
      if (st.kind === 'walk') {
        let goal;
        if (st.card) {
          if (cardSel == null || !cards[cardSel]) { const r = reachable[cardTurn++ % reachable.length]; cardSel = r[1]; }
          const c = cards[cardSel]; goal = clamp((c.x0 + c.x1) / 2, Math.max(-lim, c.x0 + 0.3), Math.min(lim, c.x1 - 0.3));
        } else if (st.inward) {
          // sneak off from wherever the card was: a fixed distance toward the middle, picked once when the walk starts
          if (sneakFor !== stepT0) { sneakFor = stepT0; sneakGoal = bx - Math.sign(bx || 1) * Math.min(st.inward * Math.max(1, halfW - 1.0), Math.abs(bx) + 0.5 * Math.max(0, halfW - 1.0)); }
          goal = sneakGoal;
        } else goal = st.to * Math.max(0, halfW - 1.0);
        dirSign = goal > bx ? 1 : -1; pose.walk = true; pose.sneak = !!st.sneak;
        pose.facing = dirSign * (Math.PI / 2 - 0.5); pose.crouch = st.sneak ? 0.13 : 0; pose.headY = 0; pose.headP = st.sneak ? 0.02 : 0.05;
        if (st.sneak) { pose.rifle = 'ready'; pose.lean = 0.12; }
        if (Math.abs(goal - bx) < (S.v.x > 0.5 * VWALK * (st.sneak ? 0.55 : 1) ? 0.36 : 0.12) * K * (st.sneak ? 0.55 : 1)) { step = (step + 1) % LOOP.length; stepT0 = t; pose.walk = false; }
      } else if (st.kind === 'jump') {
        if (cardSel == null || !cards[cardSel]) cardSel = (reachable.find(([c]) => bx > c.x0 && bx < c.x1) || reachable[0] || [null, null])[1];
        J = jumpFrame(t, cards[cardSel], cardSel, pose);
        if (J.done) { step = (step + 1) % LOOP.length; stepT0 = t; jump = null; cardSel = null; }
      } else {
        const p = clamp((t - stepT0) / st.dur, 0, 1), io = smooth(clamp(Math.min(p / 0.15, (1 - p) / 0.15), 0, 1));
        if (st.kind === 'guard') {
          // weight shifts from foot to foot, a look around, and once a hitch of the rifle back into the hands
          pose.facing = 0.75 * dirSign; pose.shift = Math.sin(p * Math.PI * 2) * io;
          pose.headY = 0.45 * Math.sin(p * Math.PI * 2 + 0.4) * io; pose.headP = 0.05;
          pose.hitch = p > 0.62 && p < 0.7 ? 1 : 0;
        } else if (st.kind === 'scan') {
          // sweep the laser along two lines of text: across one way, then back along the next line
          const sp = clamp((p - 0.12) / 0.78, 0, 1), li = sp < 0.5 ? 0 : 1, sx = smooth(li ? (sp - 0.5) * 2 : sp * 2);
          const reach = Math.max(0.6, halfW - 0.8);
          // stand facing the middle of the sweep; the chest and the rifle cover the rest, so the feet stay put
          pose.facing = (Math.atan2(reach - bx, TARGET_Z) + Math.atan2(-reach - bx, TARGET_Z)) / 2 - AIM_TH; pose.yawBand = 0.3;
          if (p > 0.08 && p < 0.94) {
            const tx = li ? -dirSign * reach + 2 * dirSign * reach * sx : dirSign * reach - 2 * dirSign * reach * sx;
            pose.rifle = 'aim'; pose.crouch = 0.03;
            pose.target = V(tx, (env.scanLines || [-1.15, -1.75])[li], 1.6);
          }
        } else if (st.kind === 'kneel') {
          // step back, settle, lower onto the knee; rise, then step the feet home
          pose.facing = dirSign * (Math.PI / 2 - 0.6); pose.crouch = 0;
          const down = p > 0.04 && p < 0.8;
          pose.kneel = down; pose.feet = down || S.kneel.x > 0.03 ? kneelOff : null;
          pose.rifle = S.kneel.x > 0.35 ? 'kneel' : 'low'; pose.headY = 0; pose.headP = 0.08;
        } else if (st.kind === 'squat') {
          // crouch down to look at something on the floor and touch it with the free hand
          pose.facing = 0.55 * dirSign; pose.crouch = 0.04;
          const down = p > 0.04 && p < 0.8;
          pose.squat = down; pose.feet = down || S.squat.x > 0.03 ? squatOff : null;
          pose.rifle = S.squat.x > 0.2 ? 'port' : 'low';
          pose.headY = 0.1 * dirSign; pose.headP = S.squat.x > 0.5 && p < 0.78 ? 0.5 : 0.05;
          pose.reach = S.squat.x > 0.8 && p > 0.32 && p < 0.62 ? 'ground' : null;
        } else if (st.kind === 'check') {
          pose.rifle = io > 0.1 ? 'check' : 'low'; pose.roll = POSE.check.roll * io;
          pose.headY = 0.55 * io; pose.headP = 0.35 * io; pose.facing = dirSign * 0.75;
          pose.lh = p > 0.35 && p < 0.7 ? 'handle' : null;
        } else if (st.kind === 'port') {
          pose.rifle = io > 0.1 ? 'port' : 'low'; pose.facing = 0.6 * dirSign;
          pose.headY = p > 0.35 && p < 0.7 ? -0.5 * dirSign : 0.1 * dirSign; pose.headP = 0;
        }
        const home = (st.kind !== 'kneel' && st.kind !== 'squat') || (S.kneel.x < 0.03 && S.squat.x < 0.03 && lastSettled);
        if (p >= 1 && home) { step = (step + 1) % LOOP.length; stepT0 = t; }
      }
    }
    api.label = label;

    // ---- body yaw: aiming turns the body so the shouldered rifle points at the target; the chest leads ----
    if (pose.target) pose.target.z = Math.max(pose.target.z, TARGET_Z);   // the page is flat: depth only sets how far the body turns
    let yawGoal = pose.facing ?? S.yaw.to, twistGoal = 0;
    if (pose.target) {
      const bear = Math.atan2(pose.target.x - bx, Math.max(0.3, pose.target.z));   // the robot stands at z = 0 on the page
      const want = bear - AIM_TH;
      yawGoal = clamp(want, -1.3, 1.3);
      if (pose.yawBand != null) yawGoal = clamp(yawGoal, pose.facing - pose.yawBand, pose.facing + pose.yawBand);
      twistGoal = clamp(want - S.yaw.x, -0.45, 0.45);
    }
    const rawYaw = yawGoal;
    if (!walking && !J?.air) {
      const fm = ((feet.R.sw ? feet.R.sw.toYaw : feet.R.yaw) + (feet.L.sw ? feet.L.sw.toYaw : feet.L.yaw)) / 2;
      yawGoal = clamp(yawGoal, fm - 0.4, fm + 0.4);
    }
    S.yaw.to = yawGoal; const yaw = S.yaw.step(dt);
    S.twist.to = twistGoal; S.twist.step(dt);

    // ---- travel: along the facing direction in the ground frame ----
    walking = pose.walk && Math.abs(yaw - (pose.facing ?? yaw)) < 0.6 && S.kneel.x < 0.1 && S.squat.x < 0.1;
    const cyc = pose.sneak ? 1.4 : CYCLE, VW = pose.sneak ? 0.55 * VWALK : VWALK;
    // a stop brakes over about one step (people stop within a stride), not a long glide the feet have to chase
    S.v.k = walking ? 14 : 30; S.v.d = 2 * Math.sqrt(S.v.k);
    S.v.to = walking ? VW : 0; const v = Math.max(0, S.v.step(dt)), walkW = clamp(v / VW, 0, 1);
    const fwd = V(Math.sin(yaw), 0, Math.cos(yaw));
    // where the body will come to rest (critically damped: x0 * 2/w + v0 / w^2), so stopping feet land there once
    const wv = Math.sqrt(S.v.k), restAhead = walking ? V() : fwd.clone().multiplyScalar(Math.max(0, 2 * v / wv + S.v.v / (wv * wv)));
    bx += fwd.x * v * dt; bz += fwd.z * v * dt;
    if (Math.abs(bx) > lim) bx = clamp(bx, -lim, lim);
    const prevPhase = phase;
    if (walking || feet.R.sw?.walk || feet.L.sw?.walk) phase = (phase + dt / cyc) % 1;

    // ---- foot planner ----
    const inWin = (ph, sd) => (ph - SWING0[sd] + 1) % 1 < SW;
    for (const [sd] of SIDES) {
      const f = feet[sd];
      if (f.sw?.walk) {
        const u = ((phase - SWING0[sd] + 1) % 1) / SW;
        if (!inWin(phase, sd) || u < f.sw.u) { f.p.copy(f.sw.to); f.yaw = f.yaw0 = f.sw.toYaw; f.sw = null; continue; }
        f.sw.u = u;
        // land ahead of the hip by half the distance the body covers during the stance
        const remain = (1 - u) * SW * cyc, d = v * (1 - SW) * cyc / 2;
        f.sw.to = ground().addScaledVector(fwd, v * remain + d).add(rotY(stanceOff[sd], yaw)); f.sw.to.y = 0; f.sw.toYaw = yaw;
      } else if (f.sw) {
        f.sw.u = clamp((t - f.sw.t0) / f.sw.dur, 0, 1);
        if (f.sw.u >= 1) { f.p.copy(f.sw.to); f.yaw = f.yaw0 = f.sw.toYaw; f.sw = null; }
      } else if (walking && inWin(phase, sd) && (!inWin(prevPhase, sd) || (phase - SWING0[sd] + 1) % 1 < 0.6 * SW)) {
        // a foot caught planted inside its swing window (walk just started) steps now, over what is left of the window
        const u0 = ((phase - SWING0[sd] + 1) % 1) / SW;
        f.sw = { walk: true, from: f.p.clone(), fromYaw: f.yaw, to: f.p.clone(), toYaw: yaw, u: u0, u0 };
      }
    }
    // standing: re-plant a foot that is out of place (after a stop, for a turn, a kneel or a squat). A turn is taken in
    // steps of at most ~0.55 rad, the foot on the turning side first, so the legs never cross.
    // the feet are set for a stance yaw that only moves when the body has turned well past it (or when the action names
    // a stance, as the scan does), so a chest or rifle sweep inside that range never makes the feet shuffle
    const stanceGoal = pose.yawBand != null ? pose.facing : rawYaw;
    if (walking || stanceYaw == null || Math.abs(stanceGoal - stanceYaw) > (pose.yawBand != null ? 0.02 : 0.35)) stanceYaw = walking ? yaw : stanceGoal;
    const stepYaw = clamp(stanceYaw, yaw - 0.9, yaw + 0.9), turnDir = Math.sign(stanceYaw - yaw);
    // a planted foot pivots on the spot to follow a small turn (up to 0.3 rad from where it was set down)
    if (!walking) for (const [sd] of SIDES) { const f = feet[sd]; if (!f.sw) { f.yaw0 ??= f.yaw; f.yaw = clamp(yaw, f.yaw0 - 0.3, f.yaw0 + 0.3); } }
    const want = sd => spot(sd, stepYaw, pose.feet || stanceOff).add(restAhead);
    // the next foot may lift once the stepping one is mostly down, so a pair of steps flows
    const late = sd => !feet[sd].sw || (!feet[sd].sw.walk && feet[sd].sw.u > 0.6);
    if (!walking && late('R') && late('L') && !(feet.R.sw && feet.L.sw) && !J?.busy && S.kneel.x < 0.03 && S.squat.x < 0.03) {
      let worst = null, we = 0;
      for (const [sd, sg] of SIDES) {
        if (feet[sd].sw) continue;
        const f = feet[sd], e = f.p.distanceTo(want(sd)) / (0.1 * K) + Math.abs(f.yaw - stepYaw) / 0.5;
        const pri = e + (sg * turnDir > 0 ? 0.6 : 0);
        if (e > 1 && pri > we) { we = pri; worst = sd; }
      }
      if (worst) {
        const f = feet[worst], to = want(worst), far = f.p.distanceTo(to) > 0.3 * K;
        f.sw = { walk: false, from: f.p.clone(), fromYaw: f.yaw, to, toYaw: stepYaw, u: 0, t0: t, dur: far ? (pose.kneel && worst === 'R' ? 0.8 : 0.5) : 0.4 };   // the step back into a kneel is a slow lunge
      }
    }
    // settled: both feet on (or nearly on) their spots; kneel and squat may begin as the last foot comes down
    const settled = lastSettled = ['R', 'L'].every(sd => feet[sd].sw ? !feet[sd].sw.walk && feet[sd].sw.u > 0.7 && feet[sd].sw.to.distanceTo(want(sd)) < 0.1 * K
      : feet[sd].p.distanceTo(want(sd)) < 0.1 * K);

    // ---- pose springs ----
    for (const k of ['shift', 'roll', 'hitch']) { S[k].to = pose[k]; S[k].step(dt); }
    // kneel and squat start only once the feet stand where they need to be
    S.kneel.to = pose.kneel && settled ? 1 : 0; S.kneel.step(dt);
    S.squat.to = pose.squat && settled ? 1 : 0; S.squat.step(dt);
    S.reach.to = pose.reach ? 1 : 0; S.reach.step(dt);
    S.crouch.to = pose.crouch * K; S.crouch.step(dt);
    // going down to a knee or a squat, the hips first sink back to the shot's crouch, so the step back into the kneel
    // is a lunge at that height instead of a plunge from full height
    S.lift.to = pose.kneel || pose.squat ? 0 : 1; const liftW = clamp(S.lift.step(dt), 0, 1);
    if (J) { S.crouch.x = S.crouch.to = J.drop; S.crouch.v = 0; }
    const kneel = clamp(S.kneel.x, 0, 1), sq = clamp(S.squat.x, 0, 1), air = J ? J.air : 0;
    robot.position.x = bx; robot.position.z = 0; robot.rotation.y = yaw; robot.updateMatrixWorld(true);
    api.x = bx;

    // ---- leg targets: the planted or stepping feet; heel strike, roll and toe-off while walking ----
    const G0 = ground(), legT = [];
    for (const [sd, sg] of SIDES) {
      const f = feet[sd];
      let gp, fy, lift = 0, pitch = 0;
      if (f.sw) {
        const u = f.sw.walk ? clamp((f.sw.u - f.sw.u0) / (1 - f.sw.u0), 0, 1) : f.sw.u;
        // a walking foot leaves the floor already moving forward (it does not hang back while the body goes on, which
        // would straighten the knee again just after toe-off); a standing step eases in and out
        const e = f.sw.walk ? 0.5 * smooth(u) + 0.5 * (1 - (1 - u) * (1 - u)) : smooth(u);
        gp = f.sw.from.clone().lerp(f.sw.to, e); fy = lerp(f.sw.fromYaw, f.sw.toYaw, e);
        // the foot clears the floor early in the swing (knee bends first), then reaches out and sets down
        lift = Math.sin(Math.PI * Math.pow(u, 0.75)) * (f.sw.walk ? (pose.sneak ? 0.09 : 0.125) : 0.06) * K;
        gp.add(rotY(V(sg * (f.sw.walk ? 0.012 : 0.04) * K * Math.sin(Math.PI * u), 0, 0), fy));   // around the other foot
        if (f.sw.walk) pitch = walkW * (u < 0.35 ? lerp(TOEOFF, -0.1, smooth(u / 0.35)) : lerp(-0.1, -0.3, smooth((u - 0.35) / 0.65)));
        else pitch = -0.15 * Math.sin(Math.PI * u);
      } else {
        gp = f.p.clone(); fy = f.yaw;
        if (walking || walkW > 0.05) {
          const sp = ((((phase - SWING0[sd] - SW) % 1) + 1) % 1) / (1 - SW);   // 0 at heel strike, 1 at toe-off
          // toe-off: the heel rises until the ankle is as high as rolling over the toes can put it, so the knee bends on into the swing
          pitch = sp > 1 ? 0 : walkW * (sp < 0.15 ? lerp(-0.3, 0, smooth(sp / 0.15)) : sp > 0.62 ? lerp(0, TOEOFF, smooth((sp - 0.62) / 0.38)) : 0);
        }
      }
      const rel = fy - yaw;
      const loc = rotY(gp.sub(G0), -yaw);                // foot ground point, robot space
      const ff = V(Math.sin(rel), 0, Math.cos(rel)), lat = Y.clone().cross(ff).normalize();
      // the kneeling foot tucks its toes: it rolls up over the toes, so they stay on the floor
      const tuck = sd === 'R' ? TUCK * kneel : 0;
      let pt = pitch * (1 - kneel) + tuck;
      if (J) pt = J.pitch;
      const pv = loc.clone().addScaledVector(ff, pt > 0 ? LTOE : -LHEEL);
      const ank = loc.clone().add(V(0, ankleH, 0)).sub(pv).applyAxisAngle(lat, pt).add(pv);
      ank.y += lift + air + (J ? J.tuck : 0);
      const pole = ff.clone().add(lat.clone().multiplyScalar(sg * (0.12 + 0.6 * sq)));   // knees over the toes; out in a squat
      legT.push({ sd, f, rel, lat, pt, tuck, ank, pole });
    }


    // ---- pelvis and spine ----
    const ph = phase * Math.PI * 2;
    // weight: the body is lowest just after each heel strike, while the front knee takes the load, and highest as it
    // passes over the standing foot. A smooth wave (no jolt), small for a robot this heavy, as in human gait data.
    const sStep = (((phase - SW) % 0.5) + 0.5) % 0.5 / 0.5;                            // 0 at a heel strike, 1 at the next
    const low = (1 + Math.cos(2 * Math.PI * (sStep - 0.12))) / 2;                      // 1 at the lowest point
    // plus a short settle as the heel takes the weight: the step lands with a felt (not jarring) thud
    const impact = Math.exp(-(((sStep - 0.1) / 0.085) ** 2));
    const bob = walkW * (0.35 * BOB * low + 0.016 * K * impact);   // most of the dip comes from the leg-length cap below
    const sway = -0.03 * K * walkW * Math.sin(ph - (SW + 0.2) * Math.PI * 2);         // over the standing foot
    const pelvisYaw = 0.08 * walkW * Math.cos(ph - SW * Math.PI * 2);                 // the swinging leg's hip comes forward
    const hipDrop = 0.05 * walkW * Math.sin(ph - (SW + 0.2) * Math.PI * 2);           // the swing side's hip drops
    // a standing step: the weight moves over the other foot first
    let stepShift = 0;
    for (const [sd, sg] of SIDES) if (feet[sd].sw && !feet[sd].sw.walk) stepShift += -sg * 0.035 * K * Math.sin(Math.PI * clamp(feet[sd].sw.u * 1.15, 0, 1));
    const shiftX = S.shift.x * 0.045 * K + stepShift;
    const off = V(sway + shiftX, 0, -kneel * 0.04 * K - sq * 0.13 * K);
    let dy = (standLift + walkW * (WALK_R - STAND_R) * legL) * liftW - (S.crouch.x + kneel * kneelDrop + bob + sq * SQ_DROP) + air;
    // a leg can't stretch past straight: where a long step needs it the hips come down (the low point of each step,
    // as in an inverted-pendulum walk), so the feet never pull off the floor
    for (const L of legT) {
      const hip = restW['Hip_' + L.sd].clone().add(off), dh = Math.hypot(hip.x - L.ank.x, hip.z - L.ank.z);
      dy = smin(dy, L.ank.y + Math.sqrt(Math.max(0, (REACH_R * legL) ** 2 - dh * dh)) - hip.y, 0.012 * K);
    }
    // on the way down to a knee the hips only ever sink (no dip-and-rise as the back foot lands and rolls onto its toes)
    if (pose.kneel && kneel < 0.99) dy = Math.min(dy, lastDy + 0.02 * K * dt);
    lastDy = dy;
    moveW(B.Root_M, off.setY(dy));
    rotW(B.Root_M, eul(0.02 * walkW + sq * 0.3, pelvisYaw, hipDrop - S.shift.x * 0.04));
    // the upper body is carried level: it counters the hips, so the rifle and head stay steady
    const lean = 0.03 * walkW + 0.01 * walkW * low + 0.02 * walkW * impact + kneel * 0.1 + sq * 0.22 + pose.lean + (J ? J.lean : 0);
    rotW(B.Spine1_M, eul(lean, -pelvisYaw, -hipDrop * 0.7 + S.shift.x * 0.03));
    rotW(B.Chest_M, eul(sq * 0.08, S.twist.x, -hipDrop * 0.3));

    // ---- rifle ----
    const chestQ = wq(B.Chest_M), chestP = toRobot(B.Chest_M);
    const dQc = chestQ.clone().multiply(restChestQ.clone().invert());
    const carry = p => p.clone().sub(restW.Chest_M).applyQuaternion(dQc).add(chestP);
    const P = POSE[pose.rifle] || POSE.low;
    // the rifle's springs work in the chest's frame: the hands carry it with the body (no lag on a jump or a kneel),
    // and only changes of grip ease in
    const dQi = dQc.clone().invert();
    const Gl = P.G.clone().add(V(0, 0.05 * K * S.hitch.x, 0.02 * K * S.hitch.x));
    let Dl = P.D.clone();
    if (pose.target) {
      const tl = robot.worldToLocal(pose.target.clone());
      let Dt = tl.sub(lastMuzzleL).normalize();
      // keep it a shoulder shot: limit how far the barrel strays from the chest's aiming direction
      const base = POSE.aim.D.clone().applyQuaternion(dQc), thb = Math.atan2(base.x, base.z);
      let dth = Math.atan2(Dt.x, Dt.z) - thb; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      Dt = dirOf(thb + clamp(dth, -0.5, 0.5), clamp(Math.asin(clamp(Dt.y, -1, 1)), -0.85, 0.6));
      Dl = Dt.applyQuaternion(dQi);
    }
    S.G.set(Gl); S.D.set(Dl);
    const G = carry(S.G.step(dt)), D = S.D.step(dt).normalize().applyQuaternion(dQc).normalize();
    const T = Y.clone().lerp(V(0, 0, 1), smooth(clamp((Math.abs(D.y) - 0.6) / 0.35, 0, 1)));
    T.addScaledVector(D, -T.dot(D)).normalize();
    T.applyAxisAngle(D, S.roll.x);
    const Rq = frameQ(D, T).multiply(rifleQ0inv);                  // rifle rotation since rest, robot space
    const gripL = G.clone().add(offL.clone().applyQuaternion(Rq));
    const handle = G.clone().add(offL.clone().multiplyScalar(0.3).add(V(0, 0.07 * K, 0.02 * K * Math.max(0, Math.sin(t * 8)))).applyQuaternion(Rq));
    S.lhW.to = pose.lh ? 1 : 0; S.lhW.step(dt);
    let handL = gripL.lerp(handle, clamp(S.lhW.x, 0, 1));
    // the free hand: to the floor in a squat, up to the card in a jump
    const reachW = J ? J.reachW : clamp(S.reach.x, 0, 1);
    const reachT = J ? J.hand : V(stanceOff.L.x * 0.4, 0.07 * K, restW.Root_M.z + 0.5 * K);
    for (const [sh, len, isL] of [[B.Shoulder_L, armL, true], [B.Shoulder_R, armR, false]]) {
      if (isL && reachW > 0.01) continue;
      const sp = toRobot(sh), h = isL ? handL : G, d = h.distanceTo(sp), m = 0.92 * len;
      if (d > m) { const pull = sp.sub(h).normalize().multiplyScalar(d - m); G.add(pull); handL = handL.clone().add(pull); }
    }
    ik2(B.Shoulder_R, B.Elbow_R, B.Wrist_R, G, V(-0.6, -0.8, -0.2));
    setW(B.Wrist_R, Rq.clone().multiply(wristRQ0));
    // the hand travels out to the side and around, never through the head
    if (reachW > 0.01) handL = handL.clone().lerp(reachT, smooth(reachW)).add(V(0.32 * K * Math.sin(Math.PI * reachW), 0, 0.1 * K * Math.sin(Math.PI * reachW)));
    ik2(B.Shoulder_L, B.Elbow_L, B.Wrist_L, handL, reachW > 0.01 ? V(0.6, -0.3, -0.5) : V(0.4, -0.9, 0));
    const followL = wq(B.Wrist_L);
    setW(B.Wrist_L, Rq.clone().multiply(wristLQ0).slerp(followL, smooth(reachW)));
    if (J && J.touchNow) {
      const hw = robot.localToWorld(toRobot(B.Wrist_L));
      api.touch = { i: J.card, x: J.world.x, y: J.world.y, miss: +hw.distanceTo(J.world).toFixed(3) };
    }
    const muzzleL = robot.worldToLocal(B.Wrist_R.localToWorld(muzzleInWrist.clone()));
    lastMuzzleL.copy(muzzleL);

    // ---- head: looks at the target, else where the action says (head leads: fast spring) ----
    let hy = pose.headY ?? 0, hp = pose.headP ?? 0;
    if (pose.target) {
      const hd = robot.worldToLocal(pose.target.clone()).sub(toRobot(B.Head_M));
      hy = Math.atan2(hd.x, hd.z) - S.twist.x; hp = Math.atan2(-hd.y, Math.hypot(hd.x, hd.z)) * 0.7;
    }
    S.hy.to = clamp(hy, -0.55, 0.55); S.hp.to = clamp(hp, -0.4, 0.5); S.hy.step(dt); S.hp.step(dt);
    // the head is held level whatever the body does (stabilised, like a camera): heading = chest twist + look
    const headQ = new THREE.Quaternion().setFromAxisAngle(Y, S.twist.x + S.hy.x)
      .multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), S.hp.x)).multiply(headLevelQ);
    const cur = wq(B.Head_M), need = headQ.clone().multiply(cur.clone().invert());
    rotW(B.Neck_M, new THREE.Quaternion().slerp(need, 0.45));
    setW(B.Head_M, headQ);

    // ---- legs: IK to the targets set above ----
    for (const { sd, f, rel, lat, pt, tuck, ank, pole } of legT) {
      ik2(B['Hip_' + sd], B['Knee_' + sd], B['Ankle_' + sd], ank, pole);
      setW(B['Ankle_' + sd], new THREE.Quaternion().setFromAxisAngle(Y, rel).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), pt))
        .multiply(footFix[sd]).multiply(ankleQ0[sd]));
      // toes stay on the ground while the heel lifts
      const toe = B['Toes_' + sd];
      // (a tucked kneeling foot bends its toes all the way back, so they lie flat instead of digging in)
      if (toe && pt > 0) rotW(toe, new THREE.Quaternion().setFromAxisAngle(lat, -(pt - tuck) * (f.sw ? 0.8 * (1 - smooth(f.sw.u / 0.3)) : 0.8) - (J ? 0 : tuck)));
    }

    // ---- laser: from the real muzzle along the real barrel ----
    S.laser.to = pose.target ? 1 : 0; S.laser.step(dt);
    const bd = barrelInWrist.clone().applyQuaternion(wq(B.Wrist_R)).applyQuaternion(rq()).normalize();
    api.muzzle.copy(robot.localToWorld(muzzleL.clone()));
    api.aimDir.copy(bd);
    api.target = pose.target ? api.muzzle.clone().addScaledVector(bd, api.muzzle.distanceTo(pose.target)) : null;
    api.laser = S.laser.x; api.locked = !!locking;
    return api;
  }

  api.tick = (now, env) => {
    const t = now / 1000; const dt = lastT == null ? 1 / 60 : clamp(t - lastT, 0, 1 / 20); lastT = t;
    return frame(t, dt, env);
  };
  api.at = (t, dt, env) => frame(t, dt, env);
  api.salute = t => { salute = t; };
  api.goto = (i, t, at = 0) => { step = i; stepT0 = t; bx = at; bz = 0; feet = null; jump = null; cardSel = null; };
  api.reset = () => { bx = 0; bz = 0; step = 0; stepT0 = 0; phase = 0; feet = null; jump = null; cardSel = null; };
  // reach check for the carry poses: hand distance / arm length, right and left (over 1 = the hand cannot reach)
  api.reach = () => Object.fromEntries(Object.entries(POSE).map(([k, p]) => {
    const T = Y.clone().lerp(V(0, 0, 1), smooth(clamp((Math.abs(p.D.y) - 0.6) / 0.35, 0, 1))); T.addScaledVector(p.D, -T.dot(p.D)).normalize();
    const R = frameQ(p.D, T).multiply(rifleQ0inv), hl = p.G.clone().add(offL.clone().applyQuaternion(R));
    const armR = restW.Shoulder_R.distanceTo(restW.Elbow_R) + restW.Elbow_R.distanceTo(restW.Wrist_R);
    const armL = restW.Shoulder_L.distanceTo(restW.Elbow_L) + restW.Elbow_L.distanceTo(restW.Wrist_L);
    return [k, [+(p.G.distanceTo(restW.Shoulder_R) / armR).toFixed(2), +(hl.distanceTo(restW.Shoulder_L) / armL).toFixed(2)]];
  }));
  api.rifle = { b0, muzzle0, th0 };
  api.bones = B; api.rest = rest;
  return api;
}
