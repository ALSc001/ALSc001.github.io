import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { releaseModel } from './stage.js';

const { degToRad: radians, lerp } = THREE.MathUtils;
const modelHeight = .14037;

// The first 23 frames open the two covers and unfold the panels. The last
// eight frames are a closed wingbeat from the commercial's first shot.
function wingMotion(model, clip) {
  const mixer = new THREE.AnimationMixer(model);
  const action = mixer.clipAction(clip).play();
  action.paused = true;
  return (open, phase) => {
    action.time = (open < 1 ? open * 23 : 23 + (phase % 1) * 8) / 24;
    mixer.update(0);
  };
}

function makeBird(model) {
  const pan = model.getObjectByName('Pan');
  const tilt = model.getObjectByName('Tilt');
  const pivot = tilt.getWorldPosition(new THREE.Vector3());
  const rest = new THREE.Euler(0, 0, 0, 'ZYX');
  const arm = new THREE.Vector3();
  model.traverse(part => { if (part.isMesh) part.frustumCulled = false; });
  return (pose, left, top) => {
    model.visible = !!pose;
    if (!pose) return;
    const { x, y, size, yaw, pitch, roll, air, phase, base } = pose;
    const fold = radians(air * (29 + 2 * Math.sin(phase * 2 * Math.PI - .7)));
    const heading = radians(lerp(base, yaw, air));
    rest.set(radians(5), heading, roll);
    model.rotation.set(rest.x - fold, heading, roll, 'ZYX');
    model.scale.setScalar(size / modelHeight);
    pan.rotation.y = radians(yaw) - heading;
    tilt.rotation.x = radians(pitch) + fold;
    model.position.set(x - left, top - y, 0);
    if (fold) {
      // Tuck the support about its actual top hinge without moving the lens.
      model.position.add(arm.copy(pivot).multiplyScalar(model.scale.x).applyEuler(rest));
      model.position.sub(arm.copy(pivot).multiplyScalar(model.scale.x).applyQuaternion(model.quaternion));
    }
  };
}

export async function createFlight(host, count) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model, animations } = await loader.loadAsync(host.dataset.assets + 'flight.glb');
  const canvas = document.createElement('canvas');
  let renderer, lighting;
  const dispose = () => {
    canvas.remove();
    releaseModel(model);
    lighting?.dispose();
    renderer?.dispose();
  };
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true, powerPreference:'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.21;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 0, -1, .1, 2000);
    camera.position.z = 1000;
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    lighting = pmrem.fromScene(room, .04);
    room.dispose();
    pmrem.dispose();
    scene.environment = lighting.texture;
    scene.environmentIntensity = .81;
    const key = new THREE.DirectionalLight(0xfff4e7, 2.25);
    const rim = new THREE.DirectionalLight(0xdceaff, 2.4);
    key.position.set(-3, 5, 4);
    rim.position.set(3, 4, -3);
    scene.add(key, rim, new THREE.HemisphereLight(0xe9f1ff, 0xe9ddd2, .72));
    const birds = Array.from({ length:count }, (_, i) => {
      const bird = i ? clone(model) : model;
      scene.add(bird);
      return makeBird(bird);
    });
    const wings = wingMotion(model, animations[0]);
    host.append(canvas);
    return {
      dispose,
      canvas,
      resize(width, height) {
        renderer.setSize(width, height);
        camera.right = width;
        camera.bottom = -height;
        camera.updateProjectionMatrix();
      },
      paint(poses, left, top, showHero) {
        canvas.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
        if (showHero) wings(poses[0].open, poses[0].phase);
        birds.forEach((move, i) => move(i === 0 && !showHero ? null : poses[i], left, top));
        renderer.render(scene, camera);
      }
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
