// Shell fur for a skinned glTF mesh (探685 scarf).
// The mesh is redrawn `layers` times, each layer pushed out along the skinned normal. Each layer keeps only the
// cross-sections of procedural strands (one per UV cell), which taper toward the tip, so the stack reads as hair.
import * as THREE from 'three';

export function addFur(mesh, o = {}) {
  const P = Object.assign({
    layers: 24,          // shells; 12 is enough on phones
    length: 0.11,        // strand length in model units (measured from the original particle hair)
    density: 1100,       // strand cells per UV unit (scarf island ~0.45 of the atlas -> ~300k strands)
    thickness: 0.42,     // strand radius at the root, in cells
    gravity: 0.35,       // droop at the tip, fraction of length
    curl: 0.25,          // sideways wander at the tip, fraction of length
    tint: new THREE.Color(0.733, 0.635, 0.573),   // hair material base colour (linear) from the original
    tintMix: 0.55,       // how far tips move from the scarf texture toward the hair colour
    rootShade: 0.5,      // self-shadow at the root
    aaGain: 1.6,         // coverage boost so thin tips survive 4x MSAA quantisation
    aa: true,            // filtered strand coverage + alpha-to-coverage (no sparkle); false = old hard cut-out
    fleece: false,       // soft, subpixel pile
    brushed: false,      // finer directional grain for the close-up scarf
    lumps: 0,            // tufts per UV unit (0 = even pile); curly, clumped fleece reads as soft cotton balls
    lumpDepth: 0.6,      // how much shorter the strands are between tufts
    lumpShade: 0.3,      // darkening in the hollows between tufts
  }, o);
  const base = mesh.material;
  const group = new THREE.Group(); group.name = mesh.name + '_fur';
  const shells = [];
  // length and gravity are given in model space; the mesh may sit under a scaled/rotated bone, so convert per frame
  const U = { uLenL: { value: P.length }, uDown: { value: new THREE.Vector3(0, -1, 0) } };
  const q = new THREE.Quaternion(), sc = new THREE.Vector3(), tp = new THREE.Vector3(), rootInv = new THREE.Matrix4();
  const modelRoot = o.root || mesh.parent;
  function sync() {
    mesh.updateWorldMatrix(true, false);
    rootInv.copy(modelRoot.matrixWorld).invert();
    const rel = new THREE.Matrix4().multiplyMatrices(rootInv, mesh.matrixWorld);
    rel.decompose(tp, q, sc);
    U.uLenL.value = P.length / sc.x;
    U.uDown.value.set(0, -1, 0).applyQuaternion(q.invert());
  }
  sync();
  for (let i = 1; i <= P.layers; i++) {
    const h = i / P.layers;
    const m = base.clone();
    m.name = base.name + '_fur' + i;
    m.alphaTest = 0; m.transparent = false;
    if (P.fleece) {
      // The solid cloth writes depth. Let each outer layer contribute fractional coverage
      // instead of flipping whole MSAA samples as a tuft crosses a pixel.
      m.transparent = true; m.depthWrite = false;
      // The loose end of the close-up scarf folds back on itself.
      m.side = P.brushed ? THREE.DoubleSide : THREE.FrontSide;
      m.forceSinglePass = true;
      m.normalMap = null; m.aoMap = null;
    } else if (P.aa) {
      // Strands are far thinner than a pixel at site sizes. A hard cut-out then picks hit/miss per pixel, and any
      // motion flips those picks (sparkle). Instead the shader returns how much of the pixel the strands cover and
      // alpha-to-coverage turns that into MSAA samples, which stays steady while the scarf or camera moves.
      // Colour replaces what is under it; alpha is added so covered pixels stay opaque on the transparent canvas.
      m.alphaToCoverage = true; m.blending = THREE.CustomBlending;
      m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor;
      m.blendEquationAlpha = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneFactor;
    }
    m.onBeforeCompile = sh => {
      sh.uniforms.uH = { value: h }; sh.uniforms.uLen = U.uLenL; sh.uniforms.uDown = U.uDown; sh.uniforms.uGrav = { value: P.gravity };
      sh.uniforms.uCurl = { value: P.curl }; sh.uniforms.uDen = { value: P.density }; sh.uniforms.uThick = { value: P.thickness };
      sh.uniforms.uTint = { value: P.tint }; sh.uniforms.uTintMix = { value: P.tintMix }; sh.uniforms.uRoot = { value: P.rootShade }; sh.uniforms.uGain = { value: P.aaGain };
      sh.uniforms.uLumps = { value: P.lumps }; sh.uniforms.uLumpD = { value: P.lumpDepth }; sh.uniforms.uLumpS = { value: P.lumpShade };
      const variant = (P.fleece ? '#define SOFT_FLEECE\n' : '') + (P.brushed ? '#define BRUSHED\n' : '');
      sh.vertexShader = variant + 'uniform float uH, uLen, uGrav, uCurl;\nuniform vec3 uDown;\n' + sh.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
        {
          vec3 n = normalize(objectNormal);
        #ifdef SOFT_FLEECE
          // Bend neighbouring fibres together in bind space. Switching the tangent axis
          // on a moving normal used to flip entire triangles during a turn.
          vec3 bend = sin(vec3(vMapUv, vMapUv.x - vMapUv.y) * 84.0 + uH * 1.8);
          #ifdef USE_SKINNING
            bend = mat3(skinMatrix) * bend;
          #endif
          transformed += n * uH * uLen + (bend - n * dot(bend, n)) * uH * uH * uLen * uCurl;
        #else
          float s = fract(sin(dot(floor(vMapUv * 4096.0), vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;   // per-texel, so it stays put when the scarf moves
          vec3 side = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
          vec3 side2 = cross(n, side);
          transformed += n * uH * uLen;
          transformed += (side * cos(s + uH * 3.0) + side2 * sin(s + uH * 3.0)) * uH * uH * uLen * uCurl;
        #endif
          transformed += uDown * uH * uH * uLen * uGrav;
        }`);
      sh.fragmentShader = variant + (P.aa ? '#define FUR_AA' + String.fromCharCode(10) : '') + 'uniform float uH, uDen, uThick, uTintMix, uRoot, uGain, uLumps, uLumpD, uLumpS;\nuniform vec3 uTint;\n' +
        'float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
        'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\n' +
        'float tuft(vec2 uv){ if (uLumps <= 0.0) return 1.0; vec2 p = uv * uLumps; float n = 0.65 * vn(p) + 0.35 * vn(p * 2.3 + 7.1); return smoothstep(0.15, 0.85, n); }\n' +
        sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        #ifdef SOFT_FLEECE
          // Integrate the pile rather than sampling individual subpixel strands.
          vec2 p = vMapUv * uLumps;
          float footprint = length(fwidth(p));
          float broad = mix(vn(p), 0.5, smoothstep(0.5, 1.6, footprint));
          float fine = mix(vn(p * 2.3 + 7.1), 0.5, smoothstep(0.2, 0.7, footprint));
          // A small amount of fabric grain stays pinned to the UVs, fading at grazing angles.
          #ifdef BRUSHED
            vec2 nap = p * vec2(11.5, 4.5);
            float grain = (vn(nap) - 0.5) * (1.0 - smoothstep(0.6, 1.6, length(fwidth(nap))));
            grain += (vn(p * vec2(3.0, 6.0) + 4.8) - 0.5) * (1.0 - smoothstep(0.09, 0.28, footprint)) * 0.7;
          #else
            float grain = (vn(p * 5.0) - 0.5) * (1.0 - smoothstep(0.12, 0.32, footprint));
          #endif
          float tf = smoothstep(0.12, 0.88, 0.60 * broad + 0.40 * fine + 0.38 * grain);
          float tip = mix(1.0 - uLumpD, 1.0, tf);
          float density = 1.0 - smoothstep(0.12, 1.08, uH / tip);
          #ifdef BRUSHED
            density *= clamp(1.0 + grain * 2.7, 0.14, 2.0);
            // Separate the tips into fine fibres. Fade back to continuous coverage
            // where the camera can no longer resolve their spacing.
            vec2 fibreUV = vMapUv * uDen;
            float width = max(length(dFdx(fibreUV)), length(dFdy(fibreUV)));
            float resolved = 1.0 - smoothstep(0.42, 1.55, width);
            float fibres = smoothstep(0.55, 0.9, vn(fibreUV));
            float tips = smoothstep(0.08, 0.50, uH) * resolved;
            density *= mix(1.0, 0.05 + 5.7 * fibres, tips);
            if (!gl_FrontFacing) density *= 0.3 * (1.0 - smoothstep(0.2, 0.64, uH));
          #endif
          float furA = 1.0 - exp(-uGain * density);
          if (furA < 0.003) discard;
        #else
          vec2 g = vMapUv * uDen; vec2 cell = floor(g);
          float r1 = h21(cell), r2 = h21(cell + 17.3), r3 = h21(cell + 41.7);
          float tf = tuft(vMapUv);                            // 1 on a tuft, 0 in the hollow between tufts
          float len = mix(0.55, 1.0, r1) * mix(1.0 - uLumpD, 1.0, tf);   // strands have different lengths
          float t = uH / len;
          vec2 c = vec2(0.5) + (vec2(r2, r3) - 0.5) * 0.4;     // jittered strand centre in its cell
          float fd = length(fract(g) - c), fr = uThick * max(0.0, 1.0 - t);
        #ifdef FUR_AA
          float w = max(length(fwidth(g)), 1e-4);             // pixel footprint, in strand cells
          float own = t > 1.0 ? 0.0 : clamp((fr - fd) / (0.7 * w) + 0.5, 0.0, 1.0);   // this strand, edge anti-aliased
          // many strands per pixel: their average cover at this height (lengths are uniform in 0.55..1)
          float lk = mix(1.0 - uLumpD, 1.0, tf);
          float alive = clamp((lk - uH) / (0.45 * lk), 0.0, 1.0), fm = uThick * max(0.0, 1.0 - uH / (0.8 * lk));
          float avg = clamp(3.14159 * fm * fm, 0.0, 1.0) * alive;
          float furA = min(1.0, mix(own, avg, smoothstep(0.5, 1.5, w)) * uGain);
          if (furA < 0.02) discard;
        #else
          if (t > 1.0 || fd > fr) discard;
          float furA = 1.0;
        #endif
        #endif`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, uTint, uTintMix * smoothstep(0.0, 1.0, uH));
          diffuseColor.rgb *= mix(uRoot, 1.0, sqrt(uH));
          diffuseColor.rgb *= 1.0 - uLumpS * (1.0 - tf);
        #ifdef SOFT_FLEECE
          diffuseColor.rgb *= 1.0 + 0.65 * grain;
          #ifdef BRUSHED
            diffuseColor.rgb *= 1.0 + 0.34 * (fibres - 0.52) * resolved;
          #endif
        #endif
          diffuseColor.a = furA;`);
    };
    m.customProgramCacheKey = () => P.brushed ? 'fur-brushed' : P.fleece ? 'fur-fleece' : 'fur' + (P.aa ? 'aa' : '');
    const s = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, m) : new THREE.Mesh(mesh.geometry, m);
    s.name = mesh.name + '_fur' + i;
    if (mesh.isSkinnedMesh) s.bind(mesh.skeleton, mesh.bindMatrix);
    s.position.copy(mesh.position); s.quaternion.copy(mesh.quaternion); s.scale.copy(mesh.scale);
    s.frustumCulled = false; s.castShadow = false; s.receiveShadow = false;
    s.renderOrder = i;
    shells.push(s); mesh.parent.add(s);
  }
  shells[0].onBeforeRender = sync;   // once per frame, before the shells draw
  return { shells, params: P, setVisible(v) { shells.forEach(s => s.visible = v); } };
}
