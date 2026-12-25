import * as THREE from "three";
import type { Cloud } from "./shapes/sample";

const vertexShader = /* glsl */ `
  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform float uMix;
  uniform float uIntro;
  uniform float uTime;
  uniform float uSize;
  uniform vec2 uPointer;
  uniform float uPush;
  uniform vec3 uShock;
  attribute vec2 slot;
  attribute vec4 seed;
  varying float vBrightness;
  varying float vSpark;

  void main() {
    vec4 from = texture2D(uFrom, slot);
    vec4 to = texture2D(uTo, slot);

    // Each particle leaves at its own moment, and swings wide on the way.
    float start = seed.x * 0.4;
    float travel = smoothstep(start, start + 0.6, uMix);
    float loose = sin(travel * 3.14159);
    vec3 point = mix(from.xyz, to.xyz, travel);
    vec3 drift = vec3(
      sin(point.y * 1.7 + uTime * 0.5 + seed.y * 6.28),
      cos(point.z * 1.5 + uTime * 0.4 + seed.z * 6.28),
      sin(point.x * 1.6 - uTime * 0.45 + seed.w * 6.28)
    );
    point += drift * loose * (0.55 + seed.y * 1.5);
    float spin = loose * (0.6 + seed.z * 0.8);
    point.xz = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * point.xz;

    // On load, everything falls in from a wide cloud.
    float arrive = smoothstep(seed.y * 0.45, seed.y * 0.45 + 0.55, uIntro);
    point = mix(point + (seed.xzw - 0.5) * vec3(16.0, 10.0, 14.0), point, arrive);

    point += drift * 0.012;

    vec4 world = modelMatrix * vec4(point, 1.0);
    vec2 away = world.xy - uPointer;
    float near = exp(-dot(away, away) * 3.2) * uPush;
    world.xy += normalize(away + 1e-4) * near * 0.5;
    world.z += near * (0.4 + seed.w * 0.9);

    // A click sends a ring through the swarm.
    vec2 fromShock = world.xy - uShock.xy;
    float reach = length(fromShock) - uShock.z * 5.0;
    float ripple = exp(-reach * reach * 7.0) * max(0.0, 1.0 - uShock.z);
    world.xyz += vec3(normalize(fromShock + 1e-4), 0.8) * ripple * 0.55;

    vec4 view = viewMatrix * world;
    vBrightness = mix(from.w, to.w, travel) * arrive;
    vSpark = step(0.86, seed.z) + loose * 0.5 + near;
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (0.55 + seed.w * 0.75 + near * 1.2) / -view.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uSpark;
  uniform float uStrength;
  varying float vBrightness;
  varying float vSpark;

  void main() {
    float edge = smoothstep(0.5, 0.32, length(gl_PointCoord - 0.5));
    float alpha = edge * clamp(vBrightness, 0.0, 1.0) * uStrength;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uInk, uSpark, clamp(vSpark, 0.0, 1.0)), alpha);
    #include <colorspace_fragment>
  }
`;

/** `side` squared particles, whose shapes live in textures so the GPU does the morphing. */
export function createSwarm(side: number) {
  const count = side * side;
  const slots = new Float32Array(count * 2);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    slots.set([((i % side) + 0.5) / side, (Math.floor(i / side) + 0.5) / side], i * 2);
    seeds.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("slot", new THREE.BufferAttribute(slots, 2));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 4));

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uFrom: { value: null as THREE.Texture | null },
      uTo: { value: null as THREE.Texture | null },
      uMix: { value: 0 },
      uIntro: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 1 },
      uPointer: { value: new THREE.Vector2(99, 99) },
      uPush: { value: 0 },
      uStrength: { value: 1 },
      uShock: { value: new THREE.Vector3(0, 0, 1) },
      uInk: { value: new THREE.Color() },
      uSpark: { value: new THREE.Color() },
    },
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    count,
    uniforms: material.uniforms,
    toTexture(cloud: Cloud) {
      const texture = new THREE.DataTexture(cloud, side, side, THREE.RGBAFormat, THREE.FloatType);
      texture.needsUpdate = true;
      return texture;
    },
  };
}
