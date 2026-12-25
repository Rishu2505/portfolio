import * as THREE from "three";
import { groundHeight, ROUTE_LENGTH, routeX } from "./valley";

const START = 30;
const SPACING = 1;
const HALF_WIDTH = 0.11;

/** The lit path along the valley floor. It fills in as the visitor scrolls. */
export function createRoute() {
  const count = Math.round((ROUTE_LENGTH + START) / SPACING);
  const positions = new Float32Array((count + 1) * 6);
  const indices: number[] = [];

  for (let i = 0; i <= count; i++) {
    const z = START - i * SPACING;
    const x = routeX(z);
    const y = groundHeight(x, z) + 0.22;
    positions.set([x - HALF_WIDTH, y, z, x + HALF_WIDTH, y, z], i * 6);
    if (i < count) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);

  const material = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uHead: { value: 0 } },
    vertexShader: /* glsl */ `
      varying float vZ;
      varying float vDepth;
      void main() {
        vZ = position.z;
        vec4 view = viewMatrix * vec4(position, 1.0);
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHead;
      varying float vZ;
      varying float vDepth;
      void main() {
        float travelled = smoothstep(uHead - 6.0, uHead + 2.0, vZ);
        float dash = step(0.45, fract(vZ * 0.5));
        float alpha = mix(0.3 * dash, 1.0, travelled) * smoothstep(110.0, 40.0, vDepth);
        gl_FragColor = vec4(1.0, 0.71, 0.24, alpha);
      }
    `,
  });

  return { mesh: new THREE.Mesh(geometry, material), uniforms: material.uniforms };
}
