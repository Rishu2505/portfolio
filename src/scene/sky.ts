import * as THREE from "three";
import type { Daylight } from "./daylight";
import { createCloudTexture } from "./noise";

/**
 * The colour of the sky in any direction: air, sun, clouds, stars and the
 * mountains around the lake. The water uses it too, so reflections always agree.
 */
export const skyShader = /* glsl */ `
  uniform vec3 uZenith, uMiddle, uHorizon, uGlow, uSunColour, uSun;
  uniform float uNight, uClouds, uDrift;
  uniform sampler2D uCloudMap;

  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float ridge(float turn, float seed) {
    float broad = textureLod(uCloudMap, vec2(turn, seed), 0.0).r;
    float middle = abs(textureLod(uCloudMap, vec2(turn * 5.0, seed * 1.7), 0.0).r - 0.5);
    float fine = abs(textureLod(uCloudMap, vec2(turn * 19.0, seed * 2.3), 0.0).r - 0.5);
    return broad * 1.25 - middle * 0.75 - fine * 0.22 - 0.28;
  }

  vec3 air(float height) {
    vec3 colour = mix(uHorizon, uMiddle, 1.0 - exp(-height * 7.0));
    return mix(colour, uZenith, smoothstep(0.03, 0.62, height));
  }

  vec3 sky(vec3 direction, float softness) {
    float height = max(direction.y, 0.0);
    float toSun = dot(direction, uSun);
    float near = max(toSun, 0.0);
    vec3 colour = air(height);
    float low = exp(-height * 2.6);
    colour += uGlow * (pow(near, 5.0) * 0.24 * low + pow(near, 48.0) * 0.3 + pow(near, 420.0) * 0.5) * (1.0 - uNight * 0.72);

    if (uNight > 0.01) {
      vec3 cell = direction * 210.0;
      float seed = hash(floor(cell));
      float point = smoothstep(0.42, 0.0, length(fract(cell) - 0.5));
      float twinkle = 0.7 + 0.3 * sin(uDrift * 40.0 + seed * 900.0);
      colour += vec3(0.82, 0.91, 1.0) * step(0.9966, seed) * point * twinkle * uNight * smoothstep(0.02, 0.3, height) * (0.6 + 2.4 * fract(seed * 7919.0));
    }

    float disc = mix(0.99962, 0.99978, uNight);
    colour += uSunColour * smoothstep(disc - softness, disc + 0.00012, toSun);

    // High, thin cloud, brighter around the sun.
    vec2 place = direction.xz / (height + 0.16);
    float veil = texture2D(uCloudMap, place * vec2(0.055, 0.13) + vec2(uDrift * 0.05, 0.3)).r;
    float wisp = texture2D(uCloudMap, place * vec2(0.17, 0.42) + vec2(uDrift * 0.09, veil * 0.35)).r;
    float cloud = smoothstep(0.4, 0.72, veil * 0.6 + wisp * 0.44) * smoothstep(0.015, 0.2, height) * uClouds;
    vec3 lit = mix(uHorizon * 1.04, uGlow * 1.25, pow(near, 3.0) * 0.7);
    colour = mix(colour, lit, cloud * mix(0.72, 0.3, uNight));

    // Mountains stand back on either side of the open water.
    float turn = atan(direction.x, -direction.z) / 6.2831853;
    float gap = smoothstep(0.012, 0.13, abs(turn));
    for (int i = 0; i < 3; i++) {
      float layer = float(i);
      float top = ridge(turn + layer * 0.31, 0.13 + layer * 0.27) * (0.4 - layer * 0.1) * mix(0.09 + layer * 0.05, 1.0, gap);
      float edge = 0.0011 + softness * 4.0;
      vec3 rock = mix(uHorizon, mix(uZenith, uMiddle, 0.18) * 0.62, 0.3 + layer * 0.21);
      rock = mix(rock, uHorizon + uGlow * pow(near, 6.0) * 0.25, exp(-height * (34.0 + layer * 16.0)) * 0.8);
      colour = mix(colour, rock, smoothstep(top + edge, top - edge, direction.y));
    }
    return colour;
  }
`;

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    vec4 place = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = place.xyww;
  }
`;

const fragmentShader = /* glsl */ `
  ${skyShader}
  varying vec3 vDirection;
  void main() {
    vec3 direction = normalize(vDirection);
    float below = step(direction.y, 0.0);
    direction.y = abs(direction.y);
    vec3 colour = sky(direction, 0.00006) * mix(1.0, 0.62, below);
    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // A little grain keeps the long gradients from banding.
    gl_FragColor.rgb += (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 160.0;
  }
`;

export type Sky = ReturnType<typeof createSky>;

export function createSky(daylight: Daylight) {
  const uniforms = { ...daylight.uniforms, uCloudMap: { value: createCloudTexture() }, uDrift: { value: 0 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), material);
  mesh.frustumCulled = false;
  // Drawn last, so only the pixels nothing else covers are paid for.
  mesh.renderOrder = 20;
  return { mesh, uniforms };
}
