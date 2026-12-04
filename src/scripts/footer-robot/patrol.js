// Footer stage for 侦 F1160: the robot patrols a strip just above the footer, standing on the footer's top rule.
// One transparent canvas starts at the strip and reaches down to the bottom of the footer (pointer-events off), so
// the laser can reach 「联系我」 and the email below. The loop plays by itself; a click on the robot gets a salute, and
// hovering or focusing the email makes it lock its laser on the address. Rendering pauses off screen and in hidden tabs.
// folio.js re-draws the footer on a language switch, so the footer is looked up again each frame, never kept.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { addFur } from '../home-robot/fur.js';
import { createPatrol } from './anim1160.js';

const UNITS = 3.4;   // the strip is 3.4 world units tall; the robot is 2.25
const FOOTER = '.home-colophon', EMAIL = '.home-footer-email';
const HAIR = new THREE.Color(0.21, 0.215, 0.212);   // scarf fleece, linear

// The occlusion baked over the whole body also darkens the key and rim light (three.js applies it to ambient only)
const AO_DIRECT = 0.75;
function lookUp(m) {
  if (m.aoMap) {
    m.aoMapIntensity = 0.9;
    m.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' +
        ' reflectedLight.directDiffuse *= mix(1.0, ambientOcclusion, ' + AO_DIRECT.toFixed(2) + ');\n' +
        ' reflectedLight.directSpecular *= mix(1.0, ambientOcclusion, ' + AO_DIRECT.toFixed(2) + ');');
    };
    m.customProgramCacheKey = () => 'aod' + AO_DIRECT;
  }
  for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = 8;
  m.needsUpdate = true;
}

export function mountPatrol(strip, canvas, { glb, small = false, onReady, onLabel } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: small ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  // Neutral keeps the baked colours close to the source textures (ACES pushed the rust toward orange)
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 1.7;
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-3, 5, 6);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 0.4); rim.position.set(4, 2, -3);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xe6e2dc, 0.4));
  const cam = new THREE.OrthographicCamera(-1, 1, 0, -1, 0.1, 50); cam.position.set(0, 0, 20);
  let W = 0, H = 0, sH = 0, ppu = 120, halfW = 1, top = 0, left = 0;
  // the canvas runs from the strip's top to the footer's bottom; camera top = 0 at the strip's top edge
  function layout() {
    const s = strip.getBoundingClientRect(), f = document.querySelector(FOOTER)?.getBoundingClientRect();
    top = s.top; left = s.left;
    const w = Math.round(s.width) || 1, h = Math.round(Math.max(s.height, f ? f.bottom - s.top : s.height)) || 1;
    if (w === W && h === H && s.height === sH) return;
    W = w; H = h; sH = s.height;
    canvas.style.height = H + 'px'; renderer.setSize(W, H, false);
    ppu = (sH || 1) / UNITS; halfW = W / 2 / ppu;
    cam.left = -halfW; cam.right = halfW; cam.top = 0; cam.bottom = -H / ppu; cam.updateProjectionMatrix();
  }
  // page pixels (viewport) -> world, in front of the robot
  const toWorld = (x, y) => new THREE.Vector3((x - left) / ppu - halfW, -(y - top) / ppu, 1.6);

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6, 1, true).translate(0, 0.5, 0),
    new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0, depthWrite: false }));
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0, depthTest: false }));
  scene.add(beam, dot);
  const robot = new THREE.Group(); scene.add(robot);
  let P = null, disposed = false, visible = true, onEmail = false, label = '';

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const T0 = performance.now();
  loader.load(glb, g => {
    if (disposed) return;
    const T1 = performance.now();
    let collar = null; g.scene.traverse(o => { if (o.isMesh && /bozi_weijin/.test(o.name)) collar = o; });
    g.scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) lookUp(m); });
    layout();
    P = createPatrol({ root: g.scene, robot, height: 2.25 });
    if (collar) {
      // the scarf is grey fleece: under the fur it takes the hair colour, matte, without the shared atlas's
      // emission and metalness for that island (they washed it to white)
      const m = collar.material.clone(), w = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      w.needsUpdate = true;
      Object.assign(m, { map: w, emissiveMap: null, metalnessMap: null, roughnessMap: null, metalness: 0, roughness: 1 });
      m.color.copy(HAIR).multiplyScalar(0.75); m.emissive.setRGB(0, 0, 0);
      collar.material = m;   // keeps a map: the fur shader places strands by its UVs
      // coarse, shaggy fleece: few thick curly strands in clumps
      addFur(collar, { root: g.scene, layers: small ? 28 : 48, length: 0.24, density: 900, thickness: 0.8, aaGain: 2,
        curl: 1.0, gravity: 0.3, tint: HAIR, tintMix: 1, rootShade: 0.5, lumps: 22, lumpDepth: 0.55, lumpShade: 0.55 });
    }
    strip._patrol = P;   // for checks in the browser console
    strip.dataset.timing = `download+parse ${Math.round(T1 - T0)} ms, setup ${Math.round(performance.now() - T1)} ms`;
    strip.classList.add('is-ready'); onReady?.();
  }, undefined, err => { strip.classList.add('is-failed'); console.warn('patrol robot', err); });

  // the footer is re-drawn on language switches: listen on the document and match the email by selector
  const enter = e => { if (e.target.closest?.(EMAIL)) onEmail = true; };
  const leave = e => { if (e.target.closest?.(EMAIL) && !e.relatedTarget?.closest?.(EMAIL)) onEmail = false; };
  const evs = [['pointerover', enter], ['pointerout', leave], ['focusin', enter], ['focusout', leave]];
  for (const [n, f] of evs) document.addEventListener(n, f);
  // a click on the robot gets a salute (the canvas lets clicks through, so listen on the strip)
  const ray = new THREE.Raycaster();
  const onDown = e => {
    if (!P) return;
    layout();
    ray.setFromCamera(new THREE.Vector2((e.clientX - left) / W * 2 - 1, -((e.clientY - top) / H) * 2 + 1), cam);
    if (ray.intersectObject(robot, true).length) P.salute(performance.now() / 1000);
  };
  strip.addEventListener('pointerdown', onDown);

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '80px' }); io.observe(canvas);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const up = new THREE.Vector3(0, 1, 0);
  let posed = false, posedLock = false, lockedEl = null;
  renderer.setAnimationLoop(now => {
    if (!visible || document.hidden) return;
    layout();
    if (P) {
      if (still.matches && posed && onEmail === posedLock) return;
      posedLock = onEmail;
      robot.position.y = -UNITS;   // the strip's bottom edge is the footer's top rule
      const env = { halfW };
      const c = document.querySelector(FOOTER + ' .home-footer-contact');
      if (c) env.scanLines = [...c.querySelectorAll('h2, p')].map(el => { const r = el.getBoundingClientRect(); return -(r.top + r.height / 2 - top) / ppu; });
      const em = document.querySelector(FOOTER + ' ' + EMAIL);
      if (onEmail && em) { const r = em.firstElementChild?.getBoundingClientRect() || em.getBoundingClientRect(); env.lockTarget = toWorld(r.left + r.width / 2, r.top + r.height / 2); }
      // reduced motion: let the springs settle into one guard pose (or the lock) and hold it, with no further frames
      let a;
      if (still.matches) { P.goto(1, 0, 0.45 * Math.max(0, halfW - 1)); for (let i = 0; i < 40; i++) a = P.at(i / 30, 1 / 30, env); }
      else a = P.tick(now, env);
      posed = still.matches;
      if (a.label !== label) { label = a.label; onLabel?.(label); }
      const lock = a.locked && a.laser > 0.6 ? em : null;
      if (lock !== lockedEl) { lockedEl?.classList.remove('is-locked'); lock?.classList.add('is-locked'); lockedEl = lock; }
      const end = a.target ? a.target.clone() : a.muzzle.clone().addScaledVector(a.aimDir, 3);
      beam.position.copy(a.muzzle); beam.quaternion.setFromUnitVectors(up, end.clone().sub(a.muzzle).normalize());
      beam.scale.set(1, a.muzzle.distanceTo(end), 1); beam.material.opacity = 0.75 * a.laser;
      dot.position.copy(end).setZ(5); dot.scale.setScalar(1 + 0.08 * Math.sin(now / 250)); dot.material.opacity = a.laser;
    }
    renderer.render(scene, cam);
  });

  return {
    dispose() {
      disposed = true; renderer.setAnimationLoop(null); io.disconnect();
      for (const [n, f] of evs) document.removeEventListener(n, f);
      strip.removeEventListener('pointerdown', onDown);
      lockedEl?.classList.remove('is-locked');
      scene.traverse(o => { if (o.isMesh) { o.geometry?.dispose(); for (const m of [].concat(o.material)) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } } });
      pmrem.dispose(); renderer.dispose();
    },
  };
}
