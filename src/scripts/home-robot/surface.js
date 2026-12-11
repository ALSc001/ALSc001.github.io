import * as THREE from 'three';

// Slightly coarser mip levels for fine paint and metal details on moving parts.
// The closer homepage shot needs less filtering than the distant patrol.
export function filterSurface(shader, bias) {
  for (const chunk of ['map_fragment', 'roughnessmap_fragment', 'metalnessmap_fragment', 'normal_fragment_maps']) {
    const filtered = THREE.ShaderChunk[chunk].replace(/texture2D\( (\w+), (v\w+Uv) \)/g, `texture2D( $1, $2, ${bias} )`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <' + chunk + '>', filtered);
  }
  // Broaden highlights where normals vary within a pixel. Flat panels keep their gloss.
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_physical_fragment>', `
    #ifdef USE_NORMALMAP_TANGENTSPACE
      vec3 nx = dFdx(normal), ny = dFdy(normal);
      float variance = min(0.12, 0.22 * (dot(nx, nx) + dot(ny, ny)));
      roughnessFactor = sqrt(roughnessFactor * roughnessFactor + variance);
    #endif
    #include <lights_physical_fragment>`);
}
