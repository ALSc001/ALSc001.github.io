// 侦 F1160 behaviour on the real rig (AdvancedSkeleton deformation bones, rest pose = shot frame 280, rifle held in both
// hands). Everything is driven from code every frame, starting from the rest pose:
//   pelvis offset -> spine/chest lean and twist -> rifle aim (pivots about the right shoulder) -> two-bone IK puts both
//   hands back on the rifle grips -> head look -> leg IK for the walk, the weight shift and the kneel.
// Motion follows the prototype (设计评审/robots/f1160-footer.html): critically damped springs, head first, body follows,
// slow in and out, a seamless patrol loop. The page supplies the stage: it positions `robot` in its own world units.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp, smooth = x => x * x * (3 - 2 * x);
class Spring {
  constructor(x = 0, k = 60) { this.x = x; this.v = 0; this.to = x; this.k = k; this.d = 2 * Math.sqrt(k); }
  step(dt) { for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.to - this.x) - this.d * this.v) * h; this.x += this.v * h; } return this.x; }
}

export const LOOP = [
  { kind: 'walk', to: 0.6 }, { kind: 'guard', dur: 2.6 }, { kind: 'scan', dur: 3.4 },
  { kind: 'walk', to: -0.6 }, { kind: 'kneel', dur: 3.8 },
  { kind: 'walk', to: 0.05 }, { kind: 'check', dur: 2.8 },
  { kind: 'walk', to: -0.3 }, { kind: 'port', dur: 3.2 },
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
  robot.add(root); robot.updateMatrixWorld(true);
  const bones = Object.values(B);
  const rest = new Map(bones.map(b => [b, { q: b.quaternion.clone(), p: b.position.clone() }]));

  // rifle: the meshes hung on Wrist_R; its long axis and muzzle come from its rest geometry
  const rifleParts = []; B.Wrist_R.traverse(o => { if (o.isMesh) rifleParts.push(o); });
  const toRobot = o => robot.worldToLocal(o.getWorldPosition(V()));
  const rb = new THREE.Box3(); for (const m of rifleParts) rb.expandByObject(m);
  const rbW = rb.clone().applyMatrix4(robot.matrixWorld.clone().invert());   // rifle box in robot space
  const W = name => toRobot(B[name]);
  const restW = Object.fromEntries(need.map(n => [n, W(n)]));
  // muzzle = the far end of the rifle's longest axis from the right hand; aim = hand -> muzzle
  const ext = rbW.getSize(V()), c = rbW.getCenter(V());
  const ax = ext.x > ext.y && ext.x > ext.z ? 'x' : ext.y > ext.z ? 'y' : 'z';
  const ends = [c.clone(), c.clone()]; ends[0][ax] = rbW.min[ax]; ends[1][ax] = rbW.max[ax];
  const muzzleR = ends[0].distanceTo(restW.Wrist_R) > ends[1].distanceTo(restW.Wrist_R) ? ends[0] : ends[1];
  const aim0 = muzzleR.clone().sub(restW.Wrist_R).normalize();       // rest aim, robot space
  // rest frames: rifle (attached to the right wrist) and left wrist, relative to the chest
  const wq = b => robot.quaternion.clone().invert().multiply(b.getWorldQuaternion(new THREE.Quaternion()));   // robot-space rotation
  const chestQ0 = wq(B.Chest_M), chestP0 = restW.Chest_M.clone();
  const wristRQ0 = wq(B.Wrist_R), wristLQ0 = wq(B.Wrist_L);
  const pivot0 = restW.Shoulder_R.clone();                             // the rifle swings about the right shoulder
  const gripL0 = restW.Wrist_L.clone();
  const muzzle0 = muzzleR.clone();
  const headUp0 = V(0, 1, 0);

  // ---- bone helpers (robot space) ----
  const _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
  function rotW(b, qRobot) {   // rotate bone b by qRobot (a rotation expressed in robot space), about its own origin
    const qw = robot.quaternion.clone().multiply(qRobot).multiply(robot.quaternion.clone().invert());
    b.parent.getWorldQuaternion(_p); _q.copy(_p).invert().multiply(qw).multiply(_p);
    b.quaternion.premultiply(_q); b.updateMatrixWorld(true);
  }
  function setW(b, qRobot) {   // give bone b this robot-space rotation
    const qw = robot.quaternion.clone().multiply(qRobot);
    b.parent.getWorldQuaternion(_p); b.quaternion.copy(_p.invert().multiply(qw)); b.updateMatrixWorld(true);
  }
  function moveW(b, dRobot) {  // translate bone b by dRobot (robot space)
    const dw = dRobot.clone().applyQuaternion(robot.quaternion).multiplyScalar(robot.scale.x);
    const inv = new THREE.Matrix4().copy(b.parent.matrixWorld).invert();
    const o = V().applyMatrix4(inv), d = dw.applyMatrix4(inv).sub(o);
    b.position.add(d); b.updateMatrixWorld(true);
  }
  const arc = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
  // two-bone IK: upper/lower/end bones; bends in the plane the limb already bends in (rest pose), or toward `pole`
  function ik2(up, lo, end, T, pole) {
    const A = toRobot(up), Bp = toRobot(lo), C = toRobot(end);
    const l1 = A.distanceTo(Bp), l2 = Bp.distanceTo(C);
    const dir = T.clone().sub(A); const d0 = dir.length(); dir.normalize();
    const d = Math.min(d0, l1 + l2 - 1e-4), dmin = Math.abs(l1 - l2) + 1e-4;
    const dd = Math.max(d, dmin);
    let pl = pole ? pole.clone() : Bp.clone().sub(A);
    pl.addScaledVector(dir, -pl.dot(dir)); if (pl.lengthSq() < 1e-10) pl = V(0, 0, 1); pl.normalize();
    const a = Math.acos(clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1));
    const E = A.clone().addScaledVector(dir, l1 * Math.cos(a)).addScaledVector(pl, l1 * Math.sin(a));
    rotW(up, arc(Bp.clone().sub(A), E.clone().sub(A)));
    const B2 = toRobot(lo), C2 = toRobot(end);
    rotW(lo, arc(C2.clone().sub(B2), A.clone().addScaledVector(dir, dd).sub(B2)));
  }

  // ---- state ----
  const S = { yaw: new Spring(1.0, 18), gait: new Spring(0, 11), ax: new Spring(aim0.x, 34), ay: new Spring(aim0.y, 34), az: new Spring(aim0.z, 34),
    hy: new Spring(0, 42), hp: new Spring(0, 42), laser: new Spring(0, 22), crouch: new Spring(0.03, 20), kneel: new Spring(0, 15),
    shift: new Spring(0, 12), twist: new Spring(0, 22), roll: new Spring(0, 26), lhW: new Spring(0, 30), lean: new Spring(0, 20) };
  let x = 0, dirSign = 1, phase = 0, step = 0, stepT0 = 0, salute = -10, lockT = -10, lastT = null, manualT = null;
  const STRIDE = 0.47 * height / 1.95, CYCLE = 1.1;
  const hipW = Math.abs(restW.Hip_L.x - restW.Hip_R.x) / 2;
  // kneel geometry from the real leg: right knee on the ground under the hip, left foot planted ahead
  const thigh = restW.Hip_R.distanceTo(restW.Knee_R), shin = restW.Knee_R.distanceTo(restW.Ankle_R);
  const footLen = restW.Ankle_R.distanceTo(toRobot(B.ToesEnd_R || B.Toes_R || B.Ankle_R));
  const hipY0 = (restW.Hip_L.y + restW.Hip_R.y) / 2, kneeR = 0.03 * height;
  const kneelDrop = Math.max(0, hipY0 - (thigh * 0.97 + kneeR));
  const api = { x: 0, halfW: 3, label: 'walk', target: null, muzzle: V(), aimDir: V(), laser: 0, locked: false, scanAt: -10 };

  function frame(t, dt, env = {}) {
    const halfW = env.halfW ?? api.halfW;
    for (const [b, r] of rest) { b.quaternion.copy(r.q); b.position.copy(r.p); }
    robot.updateMatrixWorld(true);
    const saluting = t - salute < 2.0, locking = !saluting && env.lockTarget;
    const pose = { target: null, gait: 0, aim: aim0.clone(), headY: null, headP: null, kneel: 0, shift: 0, twist: 0, roll: 0, lh: null, facing: null, lean: 0 };
    let label;
    if (saluting) {
      label = 'salute'; const q = (t - salute) / 2.0;
      pose.lh = q < 0.72 ? 'brow' : null; pose.headP = q < 0.6 ? 0.08 : 0; pose.headY = 0; pose.facing = 0.15 * dirSign;
      pose.aim = V(0.1 * dirSign, -0.9, 0.4);
    } else if (locking) {
      label = 'lock'; pose.target = env.lockTarget.clone(); pose.facing = null;
    } else {
      const st = LOOP[step]; label = st.kind;
      if (st.kind === 'walk') {
        const goal = st.to * Math.max(0, halfW - 1.0); dirSign = goal > x ? 1 : -1; pose.gait = 1;
        if (Math.abs(goal - x) < 0.05) { step = (step + 1) % LOOP.length; stepT0 = t; }
      } else {
        const p = clamp((t - stepT0) / st.dur, 0, 1), io = smooth(clamp(Math.min(p / 0.18, (1 - p) / 0.18), 0, 1));
        if (st.kind === 'guard') {
          pose.shift = Math.sin(p * Math.PI * 2) * 0.9; pose.headY = 0.55 * Math.sin(p * Math.PI * 2 + 0.6); pose.headP = 0.05; pose.facing = 0.55 * dirSign;
        } else if (st.kind === 'scan') {
          const sp = smooth(clamp((p - 0.15) / 0.72, 0, 1)), li = sp < 0.5 ? 0 : 1, sx = li ? (sp - 0.5) * 2 : sp * 2;
          if (p > 0.13 && p < 0.9) pose.target = V(dirSign * (0.85 - 1.7 * sx) * Math.max(0.5, halfW - 0.6), (env.scanLines || [-1.15, -1.75])[li], 1.6);
          pose.facing = 0.5 * dirSign; if (pose.target) api.scanAt = api.scanAt;
        } else if (st.kind === 'kneel') {
          pose.kneel = io; pose.aim = aim0.clone().lerp(V(0, -0.02, 1), io).normalize(); pose.headP = 0.12 * io; pose.headY = 0;
          pose.facing = dirSign * (Math.PI / 2 - 0.45);
        } else if (st.kind === 'check') {
          pose.roll = 0.7 * io; pose.aim = aim0.clone().lerp(V(-0.45, 0.3, 1).normalize(), io).normalize();
          pose.headY = -0.45 * io; pose.headP = 0.3 * io; pose.facing = dirSign * (Math.PI / 2 - 0.75);
          pose.lh = p > 0.3 && p < 0.68 ? 'handle' : null;
        } else if (st.kind === 'port') {
          pose.aim = aim0.clone().lerp(V(0.28, 0.85, 0.45).normalize(), io).normalize();
          pose.headY = p > 0.3 && p < 0.7 ? -1.15 : 0; pose.twist = p > 0.3 && p < 0.7 ? -0.25 : 0; pose.facing = 0.3 * dirSign;
        }
        if (p >= 1) { step = (step + 1) % LOOP.length; stepT0 = t; }
      }
    }
    api.label = label;

    // ---- locomotion ----
    S.gait.to = pose.gait; const gait = clamp(S.gait.step(dt), 0, 1);
    x += dirSign * (2 * STRIDE / CYCLE) * gait * dt; x = clamp(x, -halfW + 0.7, halfW - 0.7);
    phase = (phase + dt / CYCLE * gait) % 1;
    S.yaw.to = pose.target ? (pose.target.x > x ? 0.5 : -0.5) : pose.facing ?? dirSign * (Math.PI / 2 - 0.5);
    if (pose.gait) S.yaw.to = dirSign * (Math.PI / 2 - 0.5);
    S.yaw.step(dt);
    for (const k of ['kneel', 'shift', 'twist', 'roll']) { S[k].to = pose[k]; S[k].step(dt); }
    S.crouch.to = pose.target ? 0.05 : 0.02 + 0.03 * gait; S.crouch.step(dt);
    const kneel = S.kneel.x;
    robot.position.x = x; robot.rotation.y = S.yaw.x; robot.updateMatrixWorld(true);
    api.x = x;

    // aim, in robot space
    let aim = pose.aim.clone().normalize();
    if (pose.target) {
      const tl = robot.worldToLocal(pose.target.clone()).sub(pivot0); aim = tl.normalize(); if (aim.z < 0.25) { aim.z = 0.25; aim.normalize(); }
    }
    S.ax.to = aim.x; S.ay.to = aim.y; S.az.to = aim.z;
    aim = V(S.ax.step(dt), S.ay.step(dt), S.az.step(dt)).normalize();

    // ---- pelvis and spine ----
    const H = height;
    const bob = 0.016 * H / 1.95 * Math.cos(phase * 4 * Math.PI) * gait, sway = 0.015 * Math.sin(phase * 2 * Math.PI) * gait;
    const shiftX = S.shift.x * 0.05 * H / 1.95;
    const drop = S.crouch.x * H / 1.95 + kneel * kneelDrop - bob;
    moveW(B.Root_M, V(sway + shiftX, -drop, -kneel * 0.04));
    rotW(B.Root_M, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.06 * Math.sin(phase * 2 * Math.PI) * gait, -S.shift.x * 0.05)));
    // spine counter-rotates the pelvis yaw; chest leans with the gait/kneel and turns a little with the aim
    rotW(B.Spine1_M, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04 * gait + kneel * 0.1, -0.06 * Math.sin(phase * 2 * Math.PI) * gait, S.shift.x * 0.03)));
    const aimYaw = Math.atan2(aim.x, aim.z) - Math.atan2(aim0.x, aim0.z);
    rotW(B.Chest_M, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, clamp(aimYaw, -0.8, 0.8) * 0.3 + S.twist.x, 0)));

    // ---- rifle: rest pose relative to the chest, swung about the right shoulder from the rest aim to `aim` ----
    const chestQ = wq(B.Chest_M), chestP = toRobot(B.Chest_M);
    const dQc = chestQ.clone().multiply(chestQ0.clone().invert());                     // chest motion since rest
    const carry = p => p.clone().sub(chestP0).applyQuaternion(dQc).add(chestP);        // rest point carried by the chest
    const pivot = carry(pivot0);
    const aimC = aim0.clone().applyQuaternion(dQc);
    const swing = arc(aimC, aim).multiply(new THREE.Quaternion().setFromAxisAngle(aimC, S.roll.x));
    const rifleQ = swing.clone().multiply(dQc);                                         // total rifle rotation since rest
    const place = p => carry(p).sub(pivot).applyQuaternion(swing).add(pivot);
    const handR = place(restW.Wrist_R), handLrest = place(gripL0);
    // left hand: on the foregrip, at the brow for the salute, or working the charging handle
    let handL = handLrest.clone();
    const head0 = carry(restW.Head_M);
    if (pose.lh === 'brow') handL = head0.clone().add(V(0.13, 0.05, 0.16).multiplyScalar(H / 1.95));
    if (pose.lh === 'handle') handL = place(restW.Wrist_R.clone().lerp(gripL0, 0.35).add(V(0, 0.05 * H / 1.95, 0.02 * Math.max(0, Math.sin(t * 9)))));
    S.lhW.to = pose.lh ? 1 : 0; S.lhW.step(dt);
    handL = handLrest.lerp(handL, S.lhW.x);
    ik2(B.Shoulder_R, B.Elbow_R, B.Wrist_R, handR);
    setW(B.Wrist_R, rifleQ.clone().multiply(wristRQ0));
    ik2(B.Shoulder_L, B.Elbow_L, B.Wrist_L, handL);
    setW(B.Wrist_L, rifleQ.clone().multiply(wristLQ0));

    // ---- head: follows the rifle unless the action says otherwise (head first: faster spring) ----
    let hyT = clamp(aimYaw * 0.9, -0.8, 0.8), hpT = clamp(-(Math.asin(clamp(aim.y, -1, 1)) - Math.asin(clamp(aim0.y, -1, 1))) * 0.6, -0.4, 0.4);
    if (pose.headY != null) hyT = pose.headY; if (pose.headP != null) hpT = pose.headP;
    S.hy.to = hyT; S.hp.to = hpT; S.hy.step(dt); S.hp.step(dt);
    rotW(B.Neck_M, new THREE.Quaternion().setFromEuler(new THREE.Euler(S.hp.x * 0.4, S.hy.x * 0.4 - S.twist.x * 0.3, 0, 'YXZ')));
    rotW(B.Head_M, new THREE.Quaternion().setFromEuler(new THREE.Euler(S.hp.x * 0.6, S.hy.x * 0.6, 0, 'YXZ')));

    // ---- legs: planted stance, arcing swing; kneel puts the right knee down ----
    [['R', -1, 0], ['L', 1, 0.5]].forEach(([side, sg, ph]) => {
      const pp = (phase + ph) % 1; let offZ, lift = 0;
      if (pp < 0.5) offZ = STRIDE / 2 - STRIDE * (pp / 0.5);
      else { const q = (pp - 0.5) / 0.5; offZ = -STRIDE / 2 + STRIDE * smooth(q); lift = Math.sin(Math.PI * q) * 0.1 * H / 1.95; }
      const a0 = restW['Ankle_' + side];
      const walkT = V(a0.x + sg * Math.max(0, sg * S.shift.x) * 0.02, a0.y + lift * gait, a0.z + offZ * gait);
      const hip = toRobot(B['Hip_' + side]);
      // kneel: right knee down under the hip with the shin flat behind it and the toes tucked; left shin upright ahead
      const kneelT = side === 'R' ? V(hip.x, footLen * 0.75, hip.z - 0.04 * H - shin * 0.95) : V(hip.x + 0.02 * H, a0.y, hip.z + thigh * 0.95);
      const T = walkT.lerp(kneelT, kneel);
      ik2(B['Hip_' + side], B['Knee_' + side], B['Ankle_' + side], T, V(0, side === 'L' ? 0.3 * kneel : 0, 1).normalize());
      // feet stay level with the ground (their rest orientation), tipping with the swing; the kneeling foot tucks its toes
      const footQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-lift * gait * 0.5 + (side === 'R' ? 1.25 * kneel : 0), 0, 0));
      setW(B['Ankle_' + side], footQ.multiply(side === 'R' ? ankleQR : ankleQL));
    });

    // ---- laser ----
    S.laser.to = pose.target ? 1 : 0; S.laser.step(dt);
    const muzzle = place(muzzle0);
    api.muzzle.copy(robot.localToWorld(muzzle.clone()));
    api.aimDir.copy(aim).applyQuaternion(robot.quaternion);
    api.target = pose.target; api.laser = S.laser.x; api.locked = !!locking;
    return api;
  }
  const ankleQR = wq(B.Ankle_R), ankleQL = wq(B.Ankle_L);

  api.tick = (now, env) => {
    const t = (manualT ?? now) / 1000; const dt = lastT == null ? 1 / 60 : clamp(t - lastT, 0, 1 / 20); lastT = t;
    return frame(t, dt, env);
  };
  api.at = (t, dt, env) => frame(t, dt, env);
  api.salute = t => { salute = t; };
  api.goto = (i, t, at = 0) => { step = i; stepT0 = t; x = at; };
  api.reset = () => { x = 0; step = 0; stepT0 = 0; phase = 0; };
  api.bones = B; api.rest = rest;
  return api;
}
