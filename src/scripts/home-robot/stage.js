// Homepage stage for 探685: loads the packed GLB, adds the scarf fur and cloth, runs the behaviour loop and
// offers three looks (colour, clay, clay with wireframe). The loop plays by itself; clicks on the robot trigger its
// reactions. Rendering pauses while the stage is off screen or the tab is hidden.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { addFur } from './fur.js';
import { filterSurface } from './surface.js';
import { createCloth } from './cloth685.js';
import { createAnim } from './anim685.js';
import movie from './movie-poses.json';
import edgeMaskURL from '../../styles/tan685-edge.png?url';

const VIEW_AZ = 28, VIEW_EL = 10, VIEW_K = 1.45;   // the framing confirmed on the review loops

export function mountRobot(host, { glb, small = false, movieTime, onReady, onError, initialLook='color' } = {}) {
  const canvas = host.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: small ? 'low-power' : 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-2, 3, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.2); rim.position.set(2.5, 2, -3); scene.add(rim);
  // soft shadow on the floor, lit as the footer robot is (a high, diffuse light from the front left): a blurred cast
  // shadow from a light that only casts (intensity 0, so the shading is unchanged) and a darker contact patch under
  // the tracks. The floor draws nothing but the shadow, so the page stays white.
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const caster = new THREE.DirectionalLight(0xffffff, 0); caster.castShadow = true;
  caster.shadow.mapSize.set(256, 256); caster.shadow.radius = 16; caster.shadow.blurSamples = 32; caster.shadow.bias = -0.001;
  scene.add(caster, caster.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x1a1a24, opacity: 0.16, depthWrite: false }));
  floor.receiveShadow = true; floor.visible = false; scene.add(floor);
  const patchTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.5, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: patchTex, color: 0x1a1a24, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false }));
  patch.visible = false; scene.add(patch);
  // The interactive poses can reach beyond the movie's silhouette. Fade only
  // the two floor materials, in screen space, so a reaching hand stays solid.
  const viewport = { value:new THREE.Vector2(1,1) };
  const edgeMask = new THREE.TextureLoader().load(edgeMaskURL);
  for (const material of [floor.material, patch.material]) {
    material.onBeforeCompile = shader => {
      shader.uniforms.uShadowViewport = viewport;
      shader.uniforms.uFloorEdge = {value:edgeMask};
      shader.fragmentShader = 'uniform vec2 uShadowViewport; uniform sampler2D uFloorEdge;\n' + shader.fragmentShader.replace(
        '#include <tonemapping_fragment>',
        `vec2 uvFloor = gl_FragCoord.xy / uShadowViewport;
         gl_FragColor.a *= texture2D(uFloorEdge, uvFloor).a;
         #include <tonemapping_fragment>`
      );
    };
  }
  let ground = null;
  const LIGHT_DIR = new THREE.Vector3(-0.35, 1, 0.55).normalize(), _c = new THREE.Vector3();
  function placeShadow() {
    if (!ground) return;
    ground.root.updateMatrixWorld(true);
    const c = ground.box.setFromObject(ground.root, false).getCenter(_c);
    patch.position.set(c.x, ground.y + 0.001 * ground.r, c.z);
    caster.target.position.set(c.x, ground.y, c.z); caster.position.copy(caster.target.position).addScaledVector(LIGHT_DIR, 3 * ground.r);
  }
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const controls = { target: new THREE.Vector3(), update() { camera.lookAt(this.target); } };   // what the behaviour code expects
  let anim = null, size = null, centre = null, look = initialLook, looks = null, disposed = false, visible = true;
  let warmLooks=null, waitingForPose=false, paused=false, simulated=null, prepareSince=0;

  function frameCamera() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;   // the canvas may leave room beside it for the look switch
    // Give a tapped model the same detail budget as its movie on high-density screens.
    const ratio = Math.min(devicePixelRatio || 1, (small ? 896 : 1280) / Math.max(w, h));
    renderer.setDrawingBufferSize(w, h, ratio); camera.aspect = w / h;
    renderer.getDrawingBufferSize(viewport.value);
    looks?.setWireScale(Math.min(1,viewport.value.x/1280));
    if (size) {
      // same view as the review loops; narrow stages back the camera off so the arms and the roaming stay in frame
      const k = VIEW_K / Math.min(1, camera.aspect), a = VIEW_AZ * Math.PI / 180, e = VIEW_EL * Math.PI / 180, r = size.length() * k;
      camera.position.set(centre.x + r * Math.sin(a) * Math.cos(e), centre.y + r * Math.sin(e), centre.z + r * Math.cos(a) * Math.cos(e));
      controls.update();
    }
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(frameCamera); ro.observe(canvas);

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const T0 = performance.now();
  loader.load(glb, gltf => {
    if (disposed) return;
    const T1 = performance.now();
    const root = gltf.scene; scene.add(root);
    const box = new THREE.Box3().setFromObject(root);
    size = box.getSize(new THREE.Vector3()); centre = box.getCenter(new THREE.Vector3());
    controls.target.copy(centre); camera.near = size.length() / 100; camera.far = size.length() * 20;
    frameCamera();
    {
      const r = size.length(), y = box.min.y;
      root.traverse(o => { if (o.isMesh) o.castShadow = true; });
      floor.scale.setScalar(6 * r); floor.position.set(centre.x, y, centre.z); floor.visible = true;
      patch.scale.set(0.62 * size.x, 1, 0.62 * size.z); patch.visible = true;
      Object.assign(caster.shadow.camera, { left: -0.45 * r, right: 0.45 * r, top: 0.45 * r, bottom: -0.45 * r, near: 0.2 * r, far: 6 * r });
      caster.shadow.camera.updateProjectionMatrix();
      ground = { root, y, r, box: new THREE.Box3() };
      host._shadow = { floor, patch, caster, ground, size };   // for checks in the browser console
    }
    root.traverse(o => { if (o.name === 'Screen' && o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 1.4 }); });
    let scarf = null; root.traverse(o => { if (o.isMesh && o.name === 'shen_weijing001') scarf = o; });
    if (scarf) {
      // The accessory atlas also drives metal parts. Keep the fabric matte without altering those parts.
      scarf.material = scarf.material.clone();
      Object.assign(scarf.material, { normalMap: null, metalness: 0, metalnessMap: null, roughness: 0.92, roughnessMap: null });
    }
    // Keep the gaps between fur shells small on dense displays. Choose once at
    // load so resizing the stage never rebuilds the cloth or restarts the pose.
    const layers = small ? Math.max(10, Math.ceil(viewport.value.x / 68))
                         : Math.max(16, Math.ceil(viewport.value.x / 54));
    const fur = scarf ? addFur(scarf, { root, fleece: true, brushed: true, layers, length: 0.094, density: 2450, aaGain: 8 / layers,
      curl: 0.17, lumps: 139, lumpDepth: 0.30, lumpShade: 0.17, rootShade: 0.55 }) : null;
    const cloth = scarf ? createCloth(root, scarf, small ? { cell: 0.13, iters: 3 } : {}) : null;
    const bones = {}; root.traverse(o => { if (o.isBone || o.type === 'Bone') bones[o.name] = o; });
    anim = createAnim({ root, bones, camera, controls }, { canvas, pointer: false, cloth, fur });
    host._anim = anim;   // for checks in the browser console
    looks = makeLooks(root, fur, renderer, scene, camera, [floor, patch]);
    looks.setWireScale(Math.min(1,viewport.value.x/1280));
    setLook(look);
    host.dataset.timing = `download+parse ${Math.round(T1 - T0)} ms, setup ${Math.round(performance.now() - T1)} ms`;
    if(movieTime){
      // Upload geometry and compile the chosen material behind the playing film.
      warmLooks=['color','clay','wire'];waitingForPose=true;
    }else{host.classList.add('is-ready');onReady?.();}
  }, undefined, err => { if (!disposed) { console.warn('robot', err); onError?.(); } });

  // the loop plays on its own (Scout 2026-12-04): the pointer is not followed; a deliberate click on the robot still
  // gets a reaction, after which the loop carries on
  const ndc = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; };
  let down = null;
  const onDown = e => (down = host.classList.contains('is-ready') ? [e.clientX, e.clientY] : null);
  const onUp = e => { if (!anim || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; anim.click(...ndc(e), anim.state.t); };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp);

  const pauseClock = () => anim?.pauseClock();
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (!visible) pauseClock();
  }, { rootMargin: '80px' }); io.observe(host);
  document.addEventListener('visibilitychange', pauseClock);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  renderer.setAnimationLoop(now => {
    if (!visible || document.hidden) return;
    if(waitingForPose){
      if(warmLooks.length){
        looks.set(warmLooks.shift());placeShadow();looks.render();return;
      }
      const frame=(movie.first+Math.floor(Math.max(0,movieTime())*movie.fps+1e-5))%movie.frames;
      // Settle the scarf along the actual preceding motion while the film stays
      // visible. Keep the work per browser frame bounded on small devices.
      if(simulated===null || frame<simulated || frame-simulated>60){
        const first=Math.floor((frame-24)/movie.stride)*movie.stride;
        const row=first<0?movie.leadPoses[(first+24)/movie.stride]:movie.poses[first/movie.stride];
        anim.resumeMoviePose(row,0,movie.dt);simulated=first;prepareSince=now;
      }
      if(now-prepareSince>450 && frame-simulated>5){
        const k=Math.floor(frame/movie.stride);
        anim.resumeMoviePose(movie.poses[k],frame%movie.stride,movie.dt);simulated=frame;
      }
      const end=performance.now()+7;
      while(simulated<frame){
        ++simulated;anim.renderAt(1+anim.period+simulated*movie.dt,movie.dt);
        if(performance.now()>end && simulated<frame)return;
      }
      looks.set(look);
      anim.tick(now);placeShadow();looks.render();
      waitingForPose=false;warmLooks=null;host.classList.add('is-ready');onReady?.();return;
    }
    if(paused || !anim)return;
    if (!still.matches) anim.tick(now);
    else if (anim && !anim._posed) { anim.renderAt(1, 1 / 30); anim._posed = true; }
    placeShadow();
    looks ? looks.render() : renderer.render(scene, camera);
  });

  function setLook(name) { look = name; looks?.set(name); if(paused && looks)looks.render(); }
  return {
    setLook,
    setPaused(value){paused=value;pauseClock();},
    reactAt(x, y) {
      if (!anim) return;
      anim.tick(performance.now());
      anim.click(x, y, anim.state.t);
    },
    dispose() {
      disposed = true; renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', pauseClock);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp);
      scene.traverse(o => { if (o.isMesh) { o.geometry?.dispose(); for (const m of [].concat(o.material)) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } } });
      looks?.dispose(); edgeMask.dispose(); patchTex.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}

// colour = authored materials; clay = matte grey with the normal and AO maps kept; wire = clay with its edges on top
function makeLooks(root, fur, renderer, scene, camera, shadows = []) {
  const meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); });
  const shells = fur ? fur.shells : [];
  const orig = new Map(meshes.map(m => [m, m.material]));
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  const furTint = fur ? fur.params.tint.clone() : null, clayTint = new THREE.Color(0.93, 0.93, 0.92);
  const clay = new Map(), wire = new Map();
  for (const m of meshes) {
    const o = orig.get(m);
    if (shells.includes(m)) {
      const c = o.clone(); c.onBeforeCompile = o.onBeforeCompile; c.customProgramCacheKey = o.customProgramCacheKey;
      Object.assign(c, { map: white, color: new THREE.Color(0.93, 0.93, 0.92), metalness: 0, metalnessMap: null, roughness: 0.85, roughnessMap: null, emissive: new THREE.Color(0), emissiveMap: null });
      clay.set(m, c); continue;
    }
    const matte = new THREE.MeshStandardMaterial({ color: 0xd6d6d2, roughness: 0.55, metalness: 0, normalMap: o.normalMap || null, aoMap: o.aoMap || null, aoMapIntensity: 0.8 });
    if (o.normalMap) {
      for (const texture of [o.map, o.normalMap, o.roughnessMap]) if (texture) texture.anisotropy = 2;
      for (const surface of [o, matte]) {
        surface.onBeforeCompile = shader => filterSurface(shader, 0.4);
        surface.customProgramCacheKey = () => 'tan685-filtered';
      }
    }
    clay.set(m, matte);
    wire.set(m, new THREE.MeshBasicMaterial({ color: 0x2f3640, wireframe: true, transparent: true, opacity: 0.35, depthFunc: THREE.LessEqualDepth }));
  }
  let mode = 'color';
  return {
    setWireScale(scale){for(const w of wire.values())w.opacity=.35*scale;},
    set(name) {
      mode = name;
      if (fur) fur.params.tint.copy(name === 'color' ? furTint : clayTint);
      for (const m of meshes) m.material = name === 'color' ? orig.get(m) : clay.get(m);
      for (const c of clay.values()) { c.polygonOffset = name === 'wire'; c.polygonOffsetFactor = 1; c.polygonOffsetUnits = 1; }
    },
    render() {
      if (mode !== 'wire') { renderer.render(scene, camera); return; }
      // Draw the transparent pile once, after the underlying wire edges. Painting
      // the entire scarf grid over the fibres makes thin lines shimmer on turns.
      fur?.setVisible(false);
      renderer.autoClear = true; renderer.render(scene, camera);
      for (const [m, w] of wire) m.material = w;
      fur?.setVisible(true);
      for (const s of shadows) s.visible = false;
      renderer.autoClear = false; renderer.render(scene, camera);
      renderer.autoClear = true;
      for (const s of shadows) s.visible = true;
      for (const [m] of wire) m.material = clay.get(m);
    },
    dispose() { white.dispose(); for (const m of [...clay.values(), ...wire.values()]) m.dispose(); },
  };
}
