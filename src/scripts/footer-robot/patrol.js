// Footer stage for 侦 F1160: the robot patrols a strip just above the footer, standing on the footer's top rule.
// One transparent canvas starts at the strip and reaches down to the bottom of the footer (pointer-events off), so
// the laser can reach 「联系我」 and the email below. When cards sit just above the strip, the canvas also reaches up over
// their lower edge: the robot jumps and touches one, which lights its edge blue. The loop plays by itself; a click on the robot gets a salute, and
// hovering or focusing the email makes it lock its laser on the address. The patrol pauses off screen and in hidden tabs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { addFur } from '../home-robot/fur.js';
import { createPatrol } from './anim1160.js';
import { onPatrolTap } from './tap.js';

const UNITS = 3.4;   // the strip is 3.4 world units tall; the robot is 2.25
const FOOTER = '.home-colophon', EMAIL = '.home-footer-email', CARDS = '.archive-tile';
const BLUE = 0x2836df;   // the site's interaction blue
const V3 = () => new THREE.Vector3();
const HAIR = new THREE.Color(0.078, 0.082, 0.081);   // scarf fleece, linear

// Section through a white studio backdrop, from the top of the wall to the front of the floor.
// The curve meets both straight segments tangentially, so a moving shadow can cross the bend.
function studioBackdrop() {
  const wallZ = -0.85, slope = 0.12;
  const profile = new THREE.Path();
  profile.moveTo(wallZ, UNITS);
  profile.lineTo(wallZ, 0.5);
  profile.quadraticCurveTo(wallZ, -wallZ * slope, -0.4, 0.4 * slope);
  profile.lineTo(0.25, -0.25 * slope);
  const rows = profile.getPoints(8);
  const geometry = new THREE.PlaneGeometry(1, 1, 1, rows.length - 1);
  const vertices = geometry.attributes.position;
  rows.forEach(({ x: z, y }, row) => {
    vertices.setXYZ(2 * row, -0.5, y, z);
    vertices.setXYZ(2 * row + 1, 0.5, y, z);
  });
  geometry.computeVertexNormals();
  const material = new THREE.ShadowMaterial({ color: 0x22232a, opacity: 0.075, depthWrite: false });
  const backdrop = new THREE.Mesh(geometry, material);
  backdrop.receiveShadow = true;
  backdrop.position.y = -UNITS;
  return backdrop;
}

// The occlusion baked over the whole body also darkens the key and rim light (three.js applies it to ambient only)
const AO_DIRECT = 0.75;
function lookUp(m) {
  if (m.aoMap) {
    m.aoMapIntensity = 0.9;
    m.onBeforeCompile = sh => {
      // Sample slightly coarser mip levels for fine paint and metal details on the small, moving figure.
      for (const chunk of ['map_fragment', 'roughnessmap_fragment', 'metalnessmap_fragment', 'normal_fragment_maps']) {
        const filtered = THREE.ShaderChunk[chunk].replace(/texture2D\( (\w+), (v\w+Uv) \)/g, 'texture2D( $1, $2, 0.65 )');
        sh.fragmentShader = sh.fragmentShader.replace('#include <' + chunk + '>', filtered);
      }
      // Broaden highlights only where the mapped normal varies within a pixel.
      // The material's original roughness still controls smooth panels.
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', `
        #ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 nx = dFdx(normal), ny = dFdy(normal);
          float variance = min(0.12, 0.22 * (dot(nx, nx) + dot(ny, ny)));
          roughnessFactor = sqrt(roughnessFactor * roughnessFactor + variance);
        #endif
        #include <lights_physical_fragment>`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' +
        ' reflectedLight.directDiffuse *= mix(1.0, ambientOcclusion, ' + AO_DIRECT.toFixed(2) + ');\n' +
        ' reflectedLight.directSpecular *= mix(1.0, ambientOcclusion, ' + AO_DIRECT.toFixed(2) + ');');
    };
    m.customProgramCacheKey = () => 'aod-filtered-' + AO_DIRECT;
  }
  for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = 2;
  m.needsUpdate = true;
}

export function mountPatrol(strip, canvas, { glb, small = false, capture = false, onModelReady, onReady, onLabel, onError } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: small ? 'low-power' : 'high-performance' });
  // The mostly transparent canvas extends over the contact section. Bound its framebuffer, independently
  // of the high-resolution movie capture; MSAA still covers moving edges.
  const native = devicePixelRatio || 1;
  const captureRatio = Math.min(3, Math.max(native, small ? 1 : 2));
  const maxRatio = Math.min(small ? 2 : 1.5, Math.max(small ? 1 : 1.25, native));
  let budget = small ? 900000 : 1800000;
  // Neutral keeps the baked colours close to the source textures (ACES pushed the rust toward orange)
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment(), environmentMap = pmrem.fromScene(room, 0.04);
  room.dispose();
  scene.environment = environmentMap.texture; scene.environmentIntensity = 1.7;
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-3, 5, 6);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 0.4); rim.position.set(4, 2, -3);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xe6e2dc, 0.4));
  // Match the direction that lights the metal. The backdrop receives a soft silhouette from the animated mesh.
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const caster = new THREE.DirectionalLight(0xffffff, 0); caster.castShadow = true;
  const keyDirection = key.position.clone().normalize();
  // A texel spans 7.5 cm of the stage. Interpolated PCF gives fine limbs one continuous penumbra.
  caster.shadow.mapSize.set(64, 64); caster.shadow.bias = -0.001;
  Object.assign(caster.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 20 });
  scene.add(caster, caster.target);
  const backdrop = studioBackdrop();
  scene.add(backdrop);
  const cam = new THREE.OrthographicCamera(-1, 1, 0, -1, 0.1, 50); cam.position.set(0, 0, 20);
  let W = 0, H = 0, sH = 0, upPx = 0, ppu = 120, halfW = 1, top = 0, left = 0, cards = [];
  let dirty = true, observedFooter = null, email = null, emailTarget = null, scanLines = [], cardBounds = [];
  let movieEntry = null, entryScale = 1, enteredAt = 0;
  const invalidate = () => { dirty = true; };
  const resize = new ResizeObserver(invalidate);
  resize.observe(strip); resize.observe(document.documentElement);
  const parentChanges = new MutationObserver(invalidate);
  if (strip.parentElement) parentChanges.observe(strip.parentElement, {childList: true});
  window.addEventListener('scroll', invalidate, { passive: true, capture: true });
  window.addEventListener('resize', invalidate);
  document.fonts?.addEventListener('loadingdone', invalidate);
  function sizeBuffer() {
    const ratio = capture ? captureRatio : Math.min(maxRatio, Math.sqrt(budget / (W * (H + upPx))));
    renderer.setDrawingBufferSize(W, H + upPx, ratio);
  }
  // the canvas runs from just above the cards' lower edge (if any are near) to the footer's bottom; world y = 0 at the
  // strip's top edge
  function layout() {
    if (!dirty) return;
    dirty = false;
    const footer = document.querySelector(FOOTER);
    if (footer !== observedFooter) {
      if (observedFooter) resize.unobserve(observedFooter);
      observedFooter = footer; if (footer) resize.observe(footer);
    }
    const s = strip.getBoundingClientRect(), f = footer?.getBoundingClientRect();
    top = s.top; left = s.left;
    const unit = (s.height || 1) / UNITS;
    // only a card whose lower edge is on screen, clear of the sticky header, so the touch is seen
    const mast = document.querySelector('.mast')?.getBoundingClientRect().bottom ?? 0;
    cards = [...document.querySelectorAll(CARDS)].map(el => [el, el.getBoundingClientRect()])
      .filter(([, r]) => r.width > 0 && r.bottom <= s.top + 1 && r.bottom > s.top - 2.4 * unit && r.bottom > mast + 0.5 * unit && r.right > s.left + 40 && r.left < s.right - 40);
    const u = cards.length ? Math.round(s.top - Math.min(...cards.map(([, r]) => r.bottom)) + 0.5 * unit) : 0;
    const w = Math.round(s.width) || 1, h = Math.round(Math.max(s.height, f ? f.bottom - s.top : s.height)) || 1;
    if (w !== W || h !== H || s.height !== sH || u !== upPx) {
      W = w; H = h; sH = s.height; upPx = u;
      canvas.style.top = -upPx + 'px'; canvas.style.height = (H + upPx) + 'px'; sizeBuffer();
      ppu = (sH || 1) / UNITS; halfW = W / 2 / ppu;
      backdrop.scale.x = 2 * halfW + 2;
      cam.left = -halfW; cam.right = halfW; cam.top = upPx / ppu; cam.bottom = -H / ppu; cam.updateProjectionMatrix();
    }
    email = footer?.querySelector(EMAIL);
    const er = (email?.firstElementChild || email)?.getBoundingClientRect();
    emailTarget = er ? toWorld(er.left + er.width / 2, er.top + er.height / 2) : null;
    scanLines = [...footer?.querySelectorAll('.home-footer-contact h2, .home-footer-contact p') || []].map(el => {
      const r = el.getBoundingClientRect(); return -(r.top + r.height / 2 - top) / ppu;
    });
    cardBounds = cards.map(([, r], i) => ({ x0: (r.left - left) / ppu - halfW, x1: (r.right - left) / ppu - halfW, y: -(r.bottom - top) / ppu, i }));
  }
  // page pixels (viewport) -> world, in front of the robot
  const toWorld = (x, y) => new THREE.Vector3((x - left) / ppu - halfW, -(y - top) / ppu, 1.6);

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6, 1, true).translate(0, 0.5, 0),
    new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0, depthWrite: false }));
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0, depthTest: false }));
  // a touched card: a ring spreads from the fingertips and the card's lower edge lights up
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.075, 40), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0, depthTest: false }));
  // The first frame can arrive at t=0. Only a real card touch should start the 700 ms ripple.
  let ringT = -Infinity, touched = null, touchTimer = 0;
  scene.add(beam, dot, ring);
  const robot = new THREE.Group(); scene.add(robot);
  let P = null, disposed = false, visible = true, enabled = true, label = '';
  // contact shadows on the footer rule: a soft one under the body and a tighter one under each foot, fading as a foot
  // lifts (the camera looks along the floor, so they are flat soft smudges straddling the rule, drawn behind the robot)
  const blob = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.45, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const shade = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blob, color: 0x1a1a22, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); scene.add(m); return m; };
  const shadows = { body: shade(), R: shade(), L: shade() };
  let shadowBones = null;

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const T0 = performance.now();
  loader.load(glb, g => {
    if (disposed) return;
    const T1 = performance.now();
    let collar = null; g.scene.traverse(o => { if (o.isMesh && /bozi_weijin/.test(o.name)) collar = o; });
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; for (const m of [].concat(o.material)) lookUp(m); } });
    layout();
    P = createPatrol({ root: g.scene, robot, height: 2.25 });
    { const B = {}; g.scene.traverse(o => { if (o.isBone) B[o.name] = o; });
      shadowBones = { root: B.Root_M, R: [B.Ankle_R, B.ToesEnd_R || B.Toes_R], L: [B.Ankle_L, B.ToesEnd_L || B.Toes_L] }; }
    if (collar) {
      // the scarf is grey fleece: under the fur it takes the hair colour, matte, without the shared atlas's
      // emission and metalness for that island (they washed it to white)
      const m = collar.material.clone(), w = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      w.needsUpdate = true;
      Object.assign(m, { map: w, emissiveMap: null, metalnessMap: null, roughnessMap: null, metalness: 0, roughness: 1 });
      m.normalMap = null; m.aoMapIntensity = 0.55;
      m.color.copy(HAIR).multiplyScalar(0.75); m.emissive.setRGB(0, 0, 0);
      collar.material = m;   // keeps a map: the fur shader places strands by its UVs
      const layers = capture ? 24 : (small ? 8 : 12);
      addFur(collar, { root: g.scene, fleece: true, layers, length: 0.21, aaGain: 12 / layers,
        curl: 0.24, gravity: 0.3, tint: HAIR, tintMix: 1, rootShade: 0.45, lumps: 30, lumpDepth: 0.52, lumpShade: 0.58 });
    }
    strip._patrol = P;   // for checks in the browser console
    onModelReady?.();
    strip.dataset.timing = `download+parse ${Math.round(T1 - T0)} ms, setup ${Math.round(performance.now() - T1)} ms`;
  }, undefined, err => { if (!disposed) { console.warn('patrol robot', err); onError?.(); } });

  // a click on the robot gets a salute (the canvas lets clicks through, so listen on the strip)
  const ray = new THREE.Raycaster(), pickA = V3(), pickB = V3();
  // Picking the skinned render mesh solves every vertex again on the main thread. Test the
  // visible head, torso and limbs using the same animated joints instead.
  const pickSegments = [
    ['Neck_M', 'Head_M', .19], ['Root_M', 'Chest_M', .22],
    ...['R', 'L'].flatMap(s => [
      ['Shoulder_'+s, 'Elbow_'+s, .10], ['Elbow_'+s, 'Wrist_'+s, .10], ['Wrist_'+s, 'Cup_'+s, .10],
      ['Hip_'+s, 'Knee_'+s, .14], ['Knee_'+s, 'Ankle_'+s, .13], ['Ankle_'+s, 'ToesEnd_'+s, .105],
    ]),
    ['Wrist_R', null, .075],
  ];
  const stopTap = onPatrolTap(strip, e => {
    if (!P || !enabled || !renderedRobot) return;
    invalidate(); layout();
    ray.setFromCamera(new THREE.Vector2((e.clientX - left) / W * 2 - 1, -((e.clientY - top + upPx) / (H + upPx)) * 2 + 1), cam);
    for (const [a, b, radius] of pickSegments) {
      if (!P.bones[a] || (b && !P.bones[b])) continue;
      P.bones[a].getWorldPosition(pickA);
      if (b) P.bones[b].getWorldPosition(pickB); else pickB.copy(P.muzzle);
      if (ray.ray.distanceSqToSegment(pickA, pickB) <= radius * radius) { P.salute(); break; }
    }
  });

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; invalidate(); syncLoop(); }, { rootMargin: '80px' }); io.observe(canvas);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const up = new THREE.Vector3(0, 1, 0);
  let posed = false, posedLock = false, lockedEl = null, renderedRobot = false;
  let running = false, lastFrame = null, activeMs = 0, windowMs = 0, windowFrames = 0, slowWindows = 0, trimmed = false;
  function syncLoop() {
    const active = !disposed && !document.hidden && enabled && (visible || capture);
    if (active === running) return;
    lastFrame = null; windowMs = windowFrames = slowWindows = 0;
    running = active; renderer.setAnimationLoop(active ? renderFrame : null);
  }
  document.addEventListener('visibilitychange', syncLoop);
  function renderFrame(now) {
    if (!P || (!capture && (!visible || document.hidden))) return;
    const gap = lastFrame === null ? 0 : Math.max(0, now - lastFrame);
    lastFrame = now; activeMs += gap;
    // Two consistently slow windows exclude individual hitches and shader warm-up.
    // Lower the resolution once before considering a switch to hardware-decoded video.
    if (!capture && renderedRobot && gap > 0) {
      windowMs += gap; windowFrames++;
      if (windowMs >= 1200 && windowFrames >= 4) {
        const mean = windowMs / windowFrames;
        slowWindows = mean > (trimmed ? 70 : 38) ? slowWindows + 1 : 0;
        windowMs = windowFrames = 0;
        if (slowWindows >= 2) {
          slowWindows = 0;
          if (!trimmed) { trimmed = true; budget *= 0.5; sizeBuffer(); }
          else if (onError) { queueMicrotask(() => { if (!disposed) onError(); }); return; }
        }
      }
    }
    layout();
    if (P) {
      const em = email;
      const onEmail = !!em?.matches(':hover, :focus-within');
      if (still.matches && posed && onEmail === posedLock && renderedRobot) return;
      posedLock = onEmail;
      robot.position.y = -UNITS;   // the strip's bottom edge is the footer's top rule
      const env = { halfW, scanLines, cards: cardBounds };
      if (onEmail && emailTarget) env.lockTarget = emailTarget;
      // reduced motion: let the springs settle into one guard pose (or the lock) and hold it, with no further frames
      let a;
      if (movieEntry && !still.matches) {
        // Sample the decoded video at presentation time, after any model loading.
        const {film, seconds, aspect} = movieEntry(); movieEntry = null;
        entryScale = Math.min(1, W / (sH * aspect)); enteredAt = activeMs;
        a = P.resumeMovie(film, seconds);
      } else if (still.matches) { P.goto(1, 0, 0.45 * Math.max(0, halfW - 1)); for (let i = 0; i < 40; i++) a = P.at(i / 30, 1 / 30, env); }
      else a = P.tick(activeMs, env);
      // A narrow phone fits the recording inside the strip. Start at the same
      // magnification and keep the floor fixed as the camera returns to live size.
      if (entryScale < 1) {
        const f = Math.min(1, (activeMs - enteredAt) / 850);
        const k = entryScale + (1 - entryScale) * f * f * (3 - 2 * f);
        cam.left = -halfW / k; cam.right = halfW / k;
        cam.top = -UNITS + (UNITS + upPx / ppu) / k;
        cam.bottom = -UNITS + (UNITS - H / ppu) / k;
        cam.updateProjectionMatrix();
        if (f === 1) entryScale = 1;
      }
      posed = still.matches;
      if (a.label !== label) { label = a.label; onLabel?.(label); }
      if (a.touch && cards[a.touch.i]) {
        ringT = now; ring.position.set(a.touch.x, a.touch.y, 5);
        touched?.classList.remove('is-robot-touched'); touched = cards[a.touch.i][0]; touched.classList.add('is-robot-touched');
        clearTimeout(touchTimer); touchTimer = setTimeout(() => { touched?.classList.remove('is-robot-touched'); touched = null; }, 900);
      }
      const rk = (now - ringT) / 700;
      ring.scale.setScalar(1 + 4 * Math.min(1, Math.max(0, rk))); ring.material.opacity = rk >= 0 && rk < 1 ? 0.9 * (1 - rk) : 0;
      const lock = a.locked && a.laser > 0.6 ? em : null;
      if (lock !== lockedEl) { lockedEl?.classList.remove('is-locked'); lock?.classList.add('is-locked'); lockedEl = lock; }
      beam.position.copy(a.muzzle); beam.quaternion.setFromUnitVectors(up, a.aimDir);
      beam.scale.set(1, a.muzzle.distanceTo(a.beamEnd), 1); beam.material.opacity = 0.75 * a.laser;
      dot.position.copy(a.beamEnd).setZ(5); dot.scale.setScalar(1 + 0.08 * Math.sin(now / 250)); dot.material.opacity = a.laser;
    }
    if (visible || capture) {
      placeShadows();
      renderer.render(scene, cam);
      if (!renderedRobot) {
        renderedRobot = true;
        strip.classList.add('is-ready');
        onReady?.(label);
      }
    }
  }
  syncLoop();

  const wa = V3(), wb = V3();
  let ankle0 = -1;
  function placeShadows() {
    if (!shadowBones) return;
    robot.updateMatrixWorld(true);
    const floor = -UNITS, Z = -0.6;
    const rx = shadowBones.root.getWorldPosition(wa).x;
    caster.target.position.set(rx, floor + 1.15, 0); caster.position.copy(caster.target.position).addScaledVector(keyDirection, 8);
    let lo = 1e9, sum = 0;
    for (const sd of ['R', 'L']) {
      const [an, toe] = shadowBones[sd];
      an.getWorldPosition(wa); if (toe) toe.getWorldPosition(wb); else wb.copy(wa);
      if (ankle0 < 0) ankle0 = Math.max(0.02, wa.y - floor);
      const h = Math.max(0, Math.min(wa.y - ankle0, wb.y) - floor);   // the foot's height off the rule
      const k = Math.max(0, 1 - h / 0.25);
      const m = shadows[sd], span = Math.abs(wb.x - wa.x);
      m.position.set((wa.x + wb.x) / 2, floor, Z);
      m.scale.set(Math.max(0.22, span + 0.18) * (1 + 0.4 * (1 - k)), 0.07, 1);
      m.material.opacity = 0.5 * k * k;
      lo = Math.min(lo, h); sum += m.position.x;
    }
    const hip = shadowBones.root.getWorldPosition(wa);
    const k = Math.max(0, 1 - lo / 0.6), b = shadows.body;
    b.position.set((hip.x + sum / 2) / 2, floor, Z - 0.1);
    b.scale.set(0.9 * (0.75 + 0.25 * k), 0.10, 1);
    b.material.opacity = 0.18 * k;
  }

  return {
    matchMovie(readFrame) { movieEntry = readFrame; },
    setEnabled(value) { enabled = value; syncLoop(); },
    salute() { P?.salute(); },
    dispose() {
      disposed = true; renderer.setAnimationLoop(null); io.disconnect();
      if (strip._patrol === P) delete strip._patrol;
      resize.disconnect(); parentChanges.disconnect();
      window.removeEventListener('scroll', invalidate, true); window.removeEventListener('resize', invalidate);
      document.fonts?.removeEventListener('loadingdone', invalidate);
      document.removeEventListener('visibilitychange', syncLoop);
      stopTap();
      lockedEl?.classList.remove('is-locked'); clearTimeout(touchTimer); touched?.classList.remove('is-robot-touched');
      scene.traverse(o => { if (o.isMesh) { o.geometry?.dispose(); for (const m of [].concat(o.material)) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } } });
      blob.dispose(); environmentMap.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
