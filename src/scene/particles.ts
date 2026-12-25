import * as THREE from "three";

const starVertex = /* glsl */ `
  attribute float size;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vTwinkle;
  void main() {
    vTwinkle = 0.7 + 0.3 * sin(uTime * (0.4 + size * 0.5) + size * 40.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uPixelRatio * 2.4;
  }
`;

const starFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vTwinkle;
  void main() {
    float edge = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(0.93, 0.96, 1.0, edge * vTwinkle * uOpacity);
  }
`;

/** Stars on a dome that follows the camera. */
export function createStars(count: number) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const height = 0.04 + Math.random() * 0.96;
    const radius = Math.sqrt(1 - height * height);
    positions.set([Math.cos(angle) * radius * 380, height * 380, Math.sin(angle) * radius * 380], i * 3);
    sizes[i] = 0.5 + Math.pow(Math.random(), 4) * 1.6;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: starVertex,
    fragmentShader: starFragment,
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPixelRatio: { value: 1 } },
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms: material.uniforms };
}

const RANGE = new THREE.Vector3(44, 26, 44);

/** Light snowfall that wraps around the camera, so it never runs out. */
export function createSnow(count: number, dot: THREE.Texture) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions.set([Math.random() * RANGE.x, Math.random() * RANGE.y, Math.random() * RANGE.z], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: dot },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uRange: { value: RANGE },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uRange;
      varying float vFade;
      void main() {
        vec3 drift = vec3(sin(uTime * 0.3 + position.y) * 0.8, -uTime * 0.7, uTime * 0.15);
        vec3 corner = cameraPosition - uRange * 0.5;
        vec3 world = corner + mod(position + drift - corner, uRange);
        vec4 view = viewMatrix * vec4(world, 1.0);
        vFade = smoothstep(1.0, 4.0, -view.z) * smoothstep(22.0, 10.0, -view.z);
        gl_Position = projectionMatrix * view;
        gl_PointSize = 34.0 * uPixelRatio / max(-view.z, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying float vFade;
      void main() {
        gl_FragColor = vec4(1.0, 1.0, 1.0, texture2D(uMap, gl_PointCoord).a * vFade * 0.55);
      }
    `,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms: material.uniforms };
}
