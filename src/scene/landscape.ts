import * as THREE from "three";
import { paint } from "@/art/motifs";

const LOOP = 90;
const flat = (color: string) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
const matte = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });

/** A ring of cut-paper hills all the way round, with optional snow. */
function ridge(radius: number, base: number, rise: number, peaks: number, color: string, snow?: string) {
  const heights = Array.from({ length: peaks * 2 }, (_, index) => (index % 2 ? base + rise * (0.55 + 0.45 * Math.abs(Math.sin(index * 12.9898))) : base + rise * 0.12 * Math.abs(Math.sin(index * 4.1))));
  const strip = (top: (index: number) => [angle: number, y: number], bottom: (index: number) => [angle: number, y: number], material: THREE.Material, r: number) => {
    const vertices: number[] = [];
    const at = ([angle, y]: [number, number]) => [Math.cos(angle) * r, y, Math.sin(angle) * r];
    for (let i = 0; i < heights.length; i++) {
      const [a, b, c, d] = [at(top(i)), at(top(i + 1)), at(bottom(i)), at(bottom(i + 1))];
      vertices.push(...a, ...c, ...b, ...b, ...c, ...d);
    }
    const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    return new THREE.Mesh(geometry, material);
  };
  const angle = (index: number) => (index / heights.length) * Math.PI * 2;
  const crest = (index: number): [number, number] => [angle(index), heights[index % heights.length]];
  const group = new THREE.Group().add(strip(crest, (index) => [angle(index), -2], flat(color), radius));
  if (snow) {
    const line = base + rise * 0.5;
    const clipped = (index: number): [number, number] => {
      const [a, y] = crest(index);
      return [a, Math.max(y, line)];
    };
    const vertices: number[] = [];
    heights.forEach((y, index) => {
      if (index % 2 === 0) return;
      const [, peak] = clipped(index);
      const reach = ((peak - line) / Math.max(0.01, y - base)) * (angle(1) - angle(0));
      const r = radius - 0.2;
      const point = (offset: number, height: number) => [Math.cos(angle(index) + offset) * r, height, Math.sin(angle(index) + offset) * r];
      vertices.push(...point(0, peak), ...point(-reach, line), ...point(-reach * 0.35, line + rise * 0.08));
      vertices.push(...point(0, peak), ...point(-reach * 0.35, line + rise * 0.08), ...point(reach * 0.2, line - rise * 0.07));
      vertices.push(...point(0, peak), ...point(reach * 0.2, line - rise * 0.07), ...point(reach, line));
    });
    group.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3)), flat(snow)));
  }
  return group;
}

type Roadside = { mesh: THREE.InstancedMesh; places: { x: number; y: number; z: number; scale: number }[] };

/** The world drives past; the truck stays where it is. No trees grow within `clearing` of the camera's side. */
export function createLandscape(clearing: number) {
  const root = new THREE.Group();
  const ridges = [
    ridge(62, 1, 17, 15, "#3b6fc4", paint.white),
    ridge(50, 0, 8.5, 19, "#0f8f7a"),
    ridge(40, -0.5, 4.2, 27, paint.green),
  ];
  root.add(...ridges);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(62, 64).rotateX(-Math.PI / 2), matte("#3d9b35"));
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 7.4).rotateX(-Math.PI / 2), matte("#3a3335"));
  road.position.set(0, 0, 0.6);
  road.receiveShadow = true;
  root.add(ground, road);
  for (const z of [-2.9, 4.1]) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(120, 0.13).rotateX(-Math.PI / 2), matte(paint.white));
    line.position.set(0, 0.01, z);
    root.add(line);
  }

  const roadside: Roadside[] = [];
  const plant = (geometry: THREE.BufferGeometry, color: string, places: Roadside["places"]) => {
    const mesh = new THREE.InstancedMesh(geometry, matte(color), places.length);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    root.add(mesh);
    roadside.push({ mesh, places });
  };
  /** Scatters plants on both sides. `clear` keeps the camera's side of the road open. */
  const spots = (count: number, near: number, far: number, clear = 0) =>
    Array.from({ length: count }, (_, index) => {
      const side = index % 2 ? 1 : -1;
      return { x: (index / count) * LOOP, y: 0, z: 0.6 + side * (near + Math.random() * (far - near)) + (side > 0 ? clear : 0), scale: 0.7 + Math.random() * 0.6 };
    });

  plant(new THREE.PlaneGeometry(1.7, 0.16).rotateX(-Math.PI / 2), paint.white, Array.from({ length: 24 }, (_, index) => ({ x: (index * LOOP) / 24, y: 0.012, z: 2.1, scale: 1 })));
  const pines = spots(74, 7.5, 24, clearing);
  plant(new THREE.CylinderGeometry(0.12, 0.16, 1, 7).translate(0, 0.5, 0), "#6b3a1c", pines);
  plant(new THREE.ConeGeometry(0.95, 1.7, 7).translate(0, 1.6, 0), "#04603a", pines);
  plant(new THREE.ConeGeometry(0.7, 1.5, 7).translate(0, 2.5, 0), "#0a7a49", pines);
  const flowers = spots(170, 4.4, 9);
  plant(new THREE.IcosahedronGeometry(0.13, 0).translate(0, 0.2, 0), paint.marigold, flowers.slice(0, 90));
  plant(new THREE.IcosahedronGeometry(0.13, 0).translate(0, 0.2, 0), paint.pink, flowers.slice(90));
  const stones = Array.from({ length: 5 }, (_, index) => ({ x: index * 18 + 5, y: 0, z: -3.9, scale: 1 }));
  const stone = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  plant(new THREE.BoxGeometry(0.68, 0.7, 0.24).translate(0, 0.35, 0), paint.white, stones);
  plant(stone.translate(0, 0.7, 0), paint.marigold, stones);

  const slot = new THREE.Matrix4();
  return {
    root,
    drive(distance: number) {
      roadside.forEach(({ mesh, places }) => {
        places.forEach(({ x, y, z, scale }, index) => {
          const travelled = (((x - distance) % LOOP) + LOOP) % LOOP;
          slot.makeScale(scale, scale, scale).setPosition(travelled - LOOP / 2, y, z);
          mesh.setMatrixAt(index, slot);
        });
        mesh.instanceMatrix.needsUpdate = true;
      });
      ridges.forEach((ring, index) => (ring.rotation.y = distance * 0.0012 * (index + 1)));
    },
  };
}
