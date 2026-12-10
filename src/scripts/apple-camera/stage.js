import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

// GLB axes are +Y up and +Z out through the lens. Each pivot turns in its
// own rest frame, including the nested tilt bearing after the yoke has panned.
const views = [[-36,-8],[0,10],[32,-14]];
const rad = THREE.MathUtils.degToRad;
function hinge(object, worldAxis) {
  const rest = object.quaternion.clone();
  const local = worldAxis.applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()).invert());
  const q = new THREE.Quaternion();
  return degrees => object.quaternion.copy(rest).multiply(q.setFromAxisAngle(local,rad(degrees)));
}
export function releaseModel(model) {
  const mats=new Set(), textures=new Set();
  model.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) mats.add(m);
  });
  for (const mat of mats) {
    for(const v of Object.values(mat)) if(v?.isTexture) textures.add(v);
    mat.dispose();
  }
  for(const tex of textures) tex.dispose();
}
export async function buildRig(canvas,base) {
  const {scene:model}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base+'camera.glb');
  const yaw=model.getObjectByName('RigPan'), pitch=model.getObjectByName('RigTilt');
  if (!yaw || !pitch) { releaseModel(model); throw Error('Missing camera pivots'); }
  let renderer;
  try { renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'}); }
  catch(e) { releaseModel(model); throw e; }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  renderer.setClearColor(0xffffff,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(), pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  const lighting=pmrem.fromScene(room,0.04); room.dispose();pmrem.dispose();
  scene.environment=lighting.texture;scene.environmentIntensity=.76;
  scene.add(model);
  model.updateMatrixWorld(true);
  const panTo=hinge(yaw,new THREE.Vector3(0,1,0)),tiltTo=hinge(pitch,new THREE.Vector3(1,0,0));
  const box=new THREE.Box3().setFromObject(model,true), center=box.getCenter(new THREE.Vector3());
  const size=box.getSize(new THREE.Vector3()), h=size.y;
  const normalized=new THREE.Group();normalized.add(model);
  normalized.scale.setScalar(1/h);normalized.position.set(-center.x/h,-box.min.y/h,-center.z/h);scene.add(normalized);
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,40);
  camera.position.set(.37,1.21,2.65);camera.lookAt(0,.55,0);
  const key=new THREE.DirectionalLight(0xfff5e5,2.7);
  key.position.set(-1.7,5.5,2);key.castShadow=true;key.shadow.mapSize.set(128,128);key.shadow.radius=3;
  Object.assign(key.shadow.camera,{left:-1.5,right:1.5,top:1.5,bottom:-1.5,near:.1,far:12});
  key.shadow.bias=-.0005;key.shadow.normalBias=.006;
  const fill=new THREE.DirectionalLight(0xc4d5e6,1.5);fill.position.set(2,2,-2);
  scene.add(key,fill,new THREE.HemisphereLight(0xffffff,0xa1a4a7,.8));
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.ShadowMaterial({color:0x49515c,opacity:.095}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.004;floor.receiveShadow=true;scene.add(floor);
  let frame=0,active=false,time=0,picked=1,delayed=0;
  let y=0,p=views[1][1],vy=0,vp=0,goalY=y,goalP=p;
  function paint() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    const ratio=renderer.getPixelRatio();
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)) renderer.setSize(w,h,false);
    const view=1.42;
    camera.left=-.5*view*w/h;camera.right=-camera.left;
    camera.top=view*.5;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    panTo(y);tiltTo(p);renderer.render(scene,camera);
  }
  // An exact critically damped step keeps position and angular velocity when
  // the visitor changes targets halfway through a turn.
  const step=(x,v,to,w,dt)=>{
    const d=x-to,k=v+w*d,e=Math.exp(-w*dt);
    return [to+(d+k*dt)*e,(v-w*k*dt)*e];
  };
  function animate(now){
    frame=0;if(!active)return;
    const dt=Math.min(.05,(now-time)/1000);time=now;
    [y,vy]=step(y,vy,goalY,10.5,dt);
    const pd=Math.max(0,dt-delayed); delayed=Math.max(0,delayed-dt);
    if(pd>0)[p,vp]=step(p,vp,goalP,12,pd);
    if(Math.abs(y-goalY)+Math.abs(p-goalP)+Math.abs(vy)+Math.abs(vp)<.035){
      y=goalY;p=goalP;vy=vp=0;paint();return;
    }
    paint();frame=requestAnimationFrame(animate);
  }
  const resize=new ResizeObserver(()=>{if(active)paint()});resize.observe(canvas);
  return {
    aim(index){
      if(index===picked)return;
      picked=index;[goalY,goalP]=views[index];delayed=.085;
      if(active&&!frame){time=performance.now();frame=requestAnimationFrame(animate)}
    },
    resume(index){
      if(active)return;
      active=true;picked=index;[y,p]=views[index];goalY=y;goalP=p;vy=vp=delayed=0;paint();
    },
    pause(){active=false;cancelAnimationFrame(frame);frame=0;},
    dispose(){active=false;cancelAnimationFrame(frame);resize.disconnect();releaseModel(model);floor.geometry.dispose();floor.material.dispose();lighting.dispose();key.shadow.map?.dispose();renderer.dispose();},
  };
}
