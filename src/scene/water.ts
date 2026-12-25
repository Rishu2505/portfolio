import * as THREE from "three";
import { createWaveTexture } from "./noise";
import { skyShader, type Sky } from "./sky";

const RIPPLES = 10;
const RIPPLE_SECONDS = 4;

const vertexShader = /* glsl */ `
  varying vec3 vPlace;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    vPlace = place.xyz;
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`;

const fragmentShader = /* glsl */ `
  ${skyShader}
  uniform sampler2D uWaves, uMirror;
  uniform vec2 uResolution;
  uniform vec4 uRipples[${RIPPLES}];
  uniform float uFlow, uChop;
  varying vec3 vPlace;

  void main() {
    vec3 toEye = cameraPosition - vPlace;
    float distance = length(toEye);
    vec3 view = toEye / distance;

    vec2 place = vPlace.xz;
    vec2 slope = texture2D(uWaves, place * 0.021 + vec2(uFlow * 0.011, uFlow * 0.017)).rg * 0.45;
    slope += texture2D(uWaves, place.yx * 0.067 + vec2(-uFlow * 0.02, uFlow * 0.015)).rg * 0.33;
    slope += texture2D(uWaves, place * 0.23 + vec2(uFlow * 0.03, -uFlow * 0.04)).rg * 0.2;
    // Breezes roughen some patches and leave others like glass.
    float breeze = texture2D(uCloudMap, place * 0.006 + uFlow * 0.002).r;
    slope *= uChop * mix(0.35, 1.5, smoothstep(0.35, 0.65, breeze));

    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 ripple = uRipples[i];
      if (ripple.w <= 0.0) continue;
      vec2 away = place - ripple.xy;
      float reach = length(away) + 0.001;
      float offset = reach - ripple.z * 2.3;
      slope += away / reach * sin(offset * 7.0) * exp(-offset * offset * 1.6) * ripple.w;
    }

    vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));
    vec3 bounce = reflect(-view, normal);
    bounce.y = abs(bounce.y) + 0.0015;
    vec3 reflection = sky(normalize(bounce), 0.0005);

    // Objects come from a mirrored view of the scene, smeared a little downwards.
    vec2 screen = gl_FragCoord.xy / uResolution;
    vec2 mirror = vec2(1.0 - screen.x, screen.y);
    vec2 shift = vec2(-slope.x, -abs(slope.y) - slope.y) * vec2(0.55, 0.8) * min(1.0, 9.0 / distance + 0.25);
    vec4 objects = vec4(0.0);
    for (int i = 0; i < 4; i++) objects += texture2D(uMirror, clamp(mirror + shift * (0.55 + float(i) * 0.3), 0.001, 0.999));
    objects *= 0.25;
    reflection = reflection * (1.0 - objects.a) + objects.rgb;

    float facing = max(dot(view, normal), 0.0);
    float fresnel = 0.2 + 0.8 * pow(1.0 - facing, 3.2);
    vec3 deep = mix(uZenith, uMiddle, 0.22) * vec3(0.22, 0.34, 0.4);
    vec3 colour = mix(deep, reflection, fresnel);

    // Far water disappears into the mist along the shore.
    vec3 shore = sky(normalize(vec3(-view.x, 0.004, -view.z)), 0.0005);
    colour = mix(colour, shore, 1.0 - exp(-pow(distance * 0.0045, 1.6)));

    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb += (hash(vec3(gl_FragCoord.xy, 2.0)) - 0.5) / 160.0;
  }
`;

/** Still water with true reflections, that answers to touch. */
export function createWater(sky: Sky) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const ripples = Array.from({ length: RIPPLES }, () => new THREE.Vector4());
  const uniforms = {
    ...sky.uniforms,
    uWaves: { value: createWaveTexture() },
    uMirror: { value: target.texture },
    uResolution: { value: new THREE.Vector2() },
    uRipples: { value: ripples },
    uFlow: { value: 0 },
    uChop: { value: 0.062 },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;

  const mirrorCamera = new THREE.PerspectiveCamera();
  const surface = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02)];
  const forward = new THREE.Vector3();
  const strengths = new Float32Array(RIPPLES);
  let nextRipple = 0;

  return {
    mesh,
    /** Takes the size of the picture in device pixels. */
    resize(width: number, height: number, quality: number) {
      uniforms.uResolution.value.set(width, height);
      target.setSize(Math.round(width * quality), Math.round(height * quality));
    },
    flow(delta: number, eye: THREE.Vector3) {
      uniforms.uFlow.value += delta;
      mesh.position.set(eye.x, 0, eye.z);
      ripples.forEach((ripple, index) => {
        if (!strengths[index]) return;
        ripple.z += delta;
        const left = 1 - ripple.z / RIPPLE_SECONDS;
        if (left <= 0) strengths[index] = 0;
        ripple.w = Math.max(0, left * left) * strengths[index];
      });
    },
    touch(x: number, z: number, strength: number) {
      ripples[nextRipple].set(x, z, 0, strength);
      strengths[nextRipple] = strength;
      nextRipple = (nextRipple + 1) % RIPPLES;
    },
    /** Draws the scene as seen from below the surface. Hide the sky and water first. */
    reflect(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
      camera.getWorldDirection(forward);
      mirrorCamera.position.set(camera.position.x, -camera.position.y, camera.position.z);
      mirrorCamera.up.set(0, -1, 0);
      mirrorCamera.lookAt(camera.position.x + forward.x, -camera.position.y - forward.y, camera.position.z + forward.z);
      mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
      // The mirrored view is flipped left to right, and so is any lens shift.
      mirrorCamera.projectionMatrix.elements[8] *= -1;
      mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert();
      renderer.clippingPlanes = surface;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, mirrorCamera);
      renderer.setRenderTarget(null);
      renderer.clippingPlanes = [];
    },
    dispose: () => target.dispose(),
  };
}
