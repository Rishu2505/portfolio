import * as THREE from "three";
import { HEIGHT, WIDTH } from "./shapes";

const ASPECT = (WIDTH - 0.1) / (HEIGHT - 0.1);

export type Picture = {
  texture: THREE.Texture;
  /** Width divided by height. */
  aspect: number;
};

/** A lit screen that wipes from one picture to the next. Wide pictures turn to suit a phone held sideways. */
export function createDisplayMaterial() {
  const blank = new THREE.DataTexture(new Uint8Array([14, 18, 22, 255]), 1, 1);
  blank.needsUpdate = true;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uFrom: { value: blank as THREE.Texture },
      uTo: { value: blank as THREE.Texture },
      uAspects: { value: new THREE.Vector2(ASPECT, ASPECT) },
      uMix: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uFrom;
      uniform sampler2D uTo;
      uniform vec2 uAspects;
      uniform float uMix;
      varying vec2 vUv;

      vec4 picture(sampler2D map, float aspect) {
        bool wide = aspect > 1.0;
        vec2 uv = wide ? vec2(1.0 - vUv.y, vUv.x) : vUv;
        float screen = wide ? ${(1 / ASPECT).toFixed(4)} : ${ASPECT.toFixed(4)};
        vec2 cover = aspect > screen ? vec2(screen / aspect, 1.0) : vec2(1.0, aspect / screen);
        return texture2D(map, (uv - 0.5) * cover + 0.5);
      }

      void main() {
        float edge = uMix * 1.3 - 0.15 + sin(vUv.x * 3.14159) * 0.1 * sin(uMix * 3.14159);
        gl_FragColor = vUv.y < edge ? picture(uTo, uAspects.y) : picture(uFrom, uAspects.x);
        #include <colorspace_fragment>
      }
    `,
  });

  return {
    material,
    show(from: Picture | undefined, to: Picture | undefined, mix: number) {
      const { uFrom, uTo, uAspects, uMix } = material.uniforms;
      uFrom.value = from?.texture ?? blank;
      uTo.value = to?.texture ?? blank;
      uAspects.value.set(from?.aspect ?? ASPECT, to?.aspect ?? ASPECT);
      uMix.value = mix;
    },
  };
}
