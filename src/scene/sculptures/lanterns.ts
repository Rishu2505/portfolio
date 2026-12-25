import * as THREE from "three";
import { createRandom } from "../noise";

const [FLOATING, FLYING] = [64, 46];
const COUNT = FLOATING + FLYING;

const vertexShader = /* glsl */ `
  varying float vHeight;
  varying vec3 vNormalView;
  varying float vFar;
  void main() {
    vHeight = position.y;
    vec4 place = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    vFar = -place.z;
    gl_Position = projectionMatrix * place;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uMist;
  varying float vHeight;
  varying vec3 vNormalView;
  varying float vFar;
  void main() {
    vec3 flame = mix(vec3(3.4, 1.7, 0.55), vec3(1.5, 0.42, 0.09), smoothstep(0.05, 1.0, vHeight));
    flame *= 0.55 + 0.5 * abs(vNormalView.z);
    gl_FragColor = vec4(mix(flame, uMist, (1.0 - exp(-pow(vFar * 0.007, 2.0))) * 0.8), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const haloVertex = /* glsl */ `
  uniform float uScale;
  attribute float size;
  varying float vFar;
  void main() {
    vec4 place = modelViewMatrix * vec4(position, 1.0);
    vFar = -place.z;
    gl_PointSize = size * uScale / vFar;
    gl_Position = projectionMatrix * place;
  }
`;

const haloFragment = /* glsl */ `
  varying float vFar;
  void main() {
    float glow = pow(max(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0), 2.6);
    gl_FragColor = vec4(vec3(1.0, 0.42, 0.12) * glow * 0.5 * exp(-vFar * 0.008), 0.0);
  }
`;

/** Paper lanterns on the water, and more of them drifting up into the dusk. */
export function createLanterns(mist: { value: THREE.Color }) {
  const random = createRandom(29);
  const profile = [[0, 0], [0.34, 0], [0.4, 0.1], [0.47, 0.5], [0.43, 0.95], [0.3, 1.08], [0, 1.1]].map(([x, y]) => new THREE.Vector2(x, y));
  const outline = new THREE.SplineCurve(profile).getPoints(28);
  const material = new THREE.ShaderMaterial({ uniforms: { uMist: mist }, vertexShader, fragmentShader });
  const paper = new THREE.InstancedMesh(new THREE.LatheGeometry(outline, 32), material, COUNT);
  paper.frustumCulled = false;

  const lanterns = Array.from({ length: COUNT }, (_, index) => {
    const flies = index >= FLOATING;
    const side = random() < 0.5 ? -1 : 1;
    const z = -random() * 78;
    // The camera passes down the middle, so nothing drifts there.
    return { flies, x: side * ((z > -22 ? 6.5 : 2.6) + Math.pow(random(), 1.4) * (flies ? 34 : 24)), y: random(), z, size: 0.55 + random() * 0.6, phase: random() * 6.28 };
  });

  const positions = new Float32Array(COUNT * 3);
  const halo = new THREE.BufferGeometry();
  halo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  halo.setAttribute("size", new THREE.BufferAttribute(Float32Array.from(lanterns, ({ size }) => size * 5.2), 1));
  const haloUniforms = { uScale: { value: 1 } };
  const halos = new THREE.Points(
    halo,
    new THREE.ShaderMaterial({
      uniforms: haloUniforms,
      vertexShader: haloVertex,
      fragmentShader: haloFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    }),
  );
  halos.frustumCulled = false;
  halos.renderOrder = 30;

  const root = new THREE.Group().add(paper, halos);
  const place = new THREE.Object3D();
  return {
    root,
    /** `scale` is the height of the picture over the height one unit covers at one unit away. */
    update(time: number, scale: number) {
      haloUniforms.uScale.value = scale;
      lanterns.forEach(({ flies, x, y, z, size, phase }, index) => {
        const height = flies ? 2.5 + ((y + time * 0.006) % 1) * 24 : Math.sin(time * 0.8 + phase) * 0.05 - 0.06;
        place.position.set(x + Math.sin(time * 0.2 + phase) * 0.5, height, z);
        place.rotation.set(Math.sin(time * 0.7 + phase) * 0.05, phase, Math.cos(time * 0.6 + phase) * 0.05);
        place.scale.setScalar(size);
        place.updateMatrix();
        paper.setMatrixAt(index, place.matrix);
        positions[index * 3] = place.position.x;
        positions[index * 3 + 1] = height + size * 0.45;
        positions[index * 3 + 2] = z;
      });
      paper.instanceMatrix.needsUpdate = true;
      halo.attributes.position.needsUpdate = true;
    },
  };
}
