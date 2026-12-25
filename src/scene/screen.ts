import * as THREE from "three";
import type { Clip } from "@/content/stops";
import { frameSize } from "./shapes";

// A 1px stand-in, so swapping in the real texture never recompiles the shader.
const blank = new THREE.DataTexture(new Uint8Array([10, 20, 60, 255]), 1, 1);
blank.needsUpdate = true;

/**
 * Real footage of a project, which materialises block by block inside the frame
 * the swarm has formed. It only downloads when the visitor gets close.
 */
export function createScreen(clip: Clip, onChange: () => void) {
  const { width, height } = frameSize(clip.aspect);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uMap: { value: blank as THREE.Texture }, uReveal: { value: 0 }, uAspect: { value: clip.aspect } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uReveal;
      uniform float uAspect;
      varying vec2 vUv;
      void main() {
        vec2 cell = floor(vUv * vec2(uAspect, 1.0) * 16.0);
        float order = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453) * 0.6 + vUv.x * 0.4;
        if (order > uReveal * 1.02) discard;
        gl_FragColor = vec4(texture2D(uMap, vUv).rgb, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.visible = false;

  let requested = false;
  let video: HTMLVideoElement | null = null;

  const show = (texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    material.uniforms.uMap.value = texture;
    onChange();
  };

  return {
    mesh,
    /** `reveal` runs from 0 (hidden) to 1 (whole picture). */
    update(isNear: boolean, reveal: number, playing: boolean) {
      if (isNear && !requested) {
        requested = true;
        new THREE.TextureLoader().load(`/media/${clip.file}.jpg`, show);
      }
      mesh.visible = reveal > 0.01;
      material.uniforms.uReveal.value = reveal;

      if (!playing || !mesh.visible) {
        video?.pause();
        return;
      }
      if (!video) {
        const element = document.createElement("video");
        Object.assign(element, { muted: true, loop: true, playsInline: true, src: `/media/${clip.file}.mp4` });
        element.addEventListener("playing", () => show(new THREE.VideoTexture(element)), { once: true });
        video = element;
      }
      // Autoplay can be refused, for example in low-power mode. The poster stays up.
      if (video.paused) video.play().catch(() => {});
    },
    dispose() {
      video?.pause();
      video?.removeAttribute("src");
      video?.load();
    },
  };
}
