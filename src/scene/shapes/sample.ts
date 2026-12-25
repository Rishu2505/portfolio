import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

/** Points as x, y, z and brightness, four numbers each. */
export type Cloud = Float32Array<ArrayBuffer>;

export type Part = {
  geometry: THREE.BufferGeometry;
  /** Share of the particles this part gets, relative to its surface area. */
  density?: number;
  brightness?: number;
};

type Placement = {
  at?: [number, number, number];
  turn?: [number, number, number];
  scale?: number | [number, number, number];
};

/** Positions a geometry, so shapes can be written as a list of parts. */
export function place(geometry: THREE.BufferGeometry, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }: Placement) {
  const size = typeof scale === "number" ? ([scale, scale, scale] as const) : scale;
  return geometry
    .scale(...(size as [number, number, number]))
    .applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)))
    .translate(...at);
}

const light = new THREE.Vector3(-0.45, 0.7, 0.75).normalize();

function surfaceArea(geometry: THREE.BufferGeometry) {
  const { position } = geometry.attributes;
  const index = geometry.index;
  const count = index ? index.count : position.count;
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let area = 0;
  for (let i = 0; i < count; i += 3) {
    const at = (offset: number) => (index ? index.getX(i + offset) : i + offset);
    a.fromBufferAttribute(position, at(0));
    b.fromBufferAttribute(position, at(1)).sub(a);
    c.fromBufferAttribute(position, at(2)).sub(a);
    area += b.cross(c).length() / 2;
  }
  return area;
}

/** Scatters particles evenly over the surfaces, lit from the upper left. */
export function sampleParts(parts: readonly Part[], count: number): Cloud {
  const cloud = new Float32Array(count * 4);
  const weights = parts.map(({ geometry, density = 1 }) => surfaceArea(geometry) * density);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  let written = 0;

  parts.forEach(({ geometry, brightness = 1 }, index) => {
    const isLast = index === parts.length - 1;
    const share = isLast ? count - written : Math.round((weights[index] / total) * count);
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry)).build();
    for (let i = 0; i < share; i++) {
      sampler.sample(point, normal);
      const lit = Math.max(0, normal.dot(light));
      cloud.set([point.x, point.y, point.z, brightness * (0.22 + 0.78 * lit)], (written + i) * 4);
    }
    written += share;
    geometry.dispose();
  });

  // Shuffle, so neighbours in one shape scatter to different places in the next.
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    for (let k = 0; k < 4; k++) {
      const held = cloud[i * 4 + k];
      cloud[i * 4 + k] = cloud[j * 4 + k];
      cloud[j * 4 + k] = held;
    }
  }
  return cloud;
}
