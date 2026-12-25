import * as THREE from "three";
import type { ShapeName } from "@/content/stops";
import { samplePortrait } from "./portrait";
import { place, sampleParts, type Cloud, type Part } from "./sample";

const { PI } = Math;
const vector = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const ball = (radius: number) => new THREE.SphereGeometry(radius, 32, 20);
const cylinder = (top: number, bottom: number, height: number) => new THREE.CylinderGeometry(top, bottom, height, 40);
const ring = (radius: number, thickness: number, arc = PI * 2) => new THREE.TorusGeometry(radius, thickness, 12, 80, arc);

function tube(points: THREE.Vector3[], radius: number, closed = false) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), points.length * 12, radius, 8, closed);
}

const rod = (from: THREE.Vector3, to: THREE.Vector3, radius: number) =>
  new THREE.TubeGeometry(new THREE.LineCurve3(from, to), 1, radius, 8);

function solid(shape: THREE.Shape, depth: number) {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.06,
    curveSegments: 24,
  }).translate(0, 0, -depth / 2);
}

/** Outline of a screen, ready for a video plane to appear inside it. */
export function frameSize(aspect: number) {
  const height = aspect < 1 ? 2.7 : 4.1 / aspect;
  return { width: height * aspect, height };
}

function frame(aspect: number, { offset = 0, grow = 0, back = 0, density = 3 } = {}): Part[] {
  const { width, height } = frameSize(aspect);
  const [x, y] = [width / 2 + 0.07 + grow, height / 2 + 0.07 + grow];
  const corners = [vector(-x, -y, -back), vector(x, -y, -back), vector(x, y, -back), vector(-x, y, -back)].map((corner) => corner.setX(corner.x + offset));
  return corners.map((corner, index) => ({ geometry: rod(corner, corners[(index + 1) % 4], 0.03), density }));
}

/** Fainter copies of an outline, receding behind it. */
const echoes = (aspect: number) =>
  [0.22, 0.5, 0.85, 1.3].flatMap((grow, index) => frame(aspect, { grow, back: 0.5 + index * 0.65, density: 1.5 / (index + 1) }));

const PHONE_GAP = 1.5;
export const phoneOffset = (index: number, total: number) => (index - (total - 1) / 2) * PHONE_GAP;

const builders: Record<Exclude<ShapeName, "portrait">, (aspect: number) => Part[]> = {
  dumbbell: () =>
    [
      { geometry: cylinder(0.13, 0.13, 3.9), brightness: 1.1 },
      ...[-1, 1].flatMap((side) => [
        { geometry: cylinder(1.12, 1.12, 0.3).translate(0, side * 1.12, 0) },
        { geometry: cylinder(0.92, 0.92, 0.26).translate(0, side * 1.46, 0) },
        { geometry: cylinder(0.62, 0.62, 0.2).translate(0, side * 1.73, 0) },
      ]),
    ].map((part) => ({ ...part, geometry: place(part.geometry, { turn: [0.5, 0.35, PI / 2 - 0.42] }) })),

  rings: () => [
    { geometry: place(ring(1.65, 0.1), { scale: [1, 0.62, 1], turn: [0.35, 0.3, 0] }) },
    { geometry: place(ring(1.65, 0.1), { scale: [1, 0.62, 1], turn: [PI / 2 + 0.3, 0, 0.5] }) },
    { geometry: place(ring(1.65, 0.1), { scale: [1, 0.62, 1], turn: [0.2, PI / 2 + 0.35, 1.2] }) },
    { geometry: ball(0.5), density: 1.6, brightness: 1.15 },
  ],

  layers: () =>
    Array.from({ length: 7 }, (_, index) => ({
      geometry: place(box(2.5, 0.07, 2.5), { turn: [0.55, PI / 4, 0], at: [0, (index - 3) * 0.34, 0] }),
      density: 0.7 + index * 0.08,
      brightness: 0.75 + index * 0.06,
    })),

  display: (aspect) => [
    ...frame(aspect),
    ...echoes(aspect),
  ],

  phones: (aspect) => Array.from({ length: 4 }, (_, index) => frame(aspect, { offset: phoneOffset(index, 4) })).flat(),

  pin: () => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -1.75);
    shape.bezierCurveTo(-0.35, -0.8, -1.12, -0.2, -1.12, 0.62);
    shape.absarc(0, 0.62, 1.12, PI, 0, true);
    shape.bezierCurveTo(1.12, -0.2, 0.35, -0.8, 0, -1.75);
    shape.holes.push(new THREE.Path().absarc(0, 0.62, 0.46, 0, PI * 2, true));
    const apps = Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * PI * 2;
      return vector(Math.cos(angle) * 2.25, -1.55 + Math.sin(angle) * 0.45, Math.sin(angle) * 1.7);
    });
    return [
      { geometry: solid(shape, 0.45).translate(0, 0.35, 0) },
      { geometry: tube(apps, 0.022, true), density: 2 },
      ...apps.map((point) => ({ geometry: ball(0.17).translate(point.x, point.y, point.z), density: 1.6, brightness: 1.1 })),
    ];
  },

  shirt: () => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.55, 1.6);
    shape.quadraticCurveTo(0, 1.05, 0.55, 1.6);
    shape.lineTo(1.15, 1.4).lineTo(2.05, 0.45).lineTo(1.4, -0.1).lineTo(1.05, 0.25);
    shape.lineTo(1.1, -1.8).quadraticCurveTo(0, -1.95, -1.1, -1.8).lineTo(-1.05, 0.25);
    shape.lineTo(-1.4, -0.1).lineTo(-2.05, 0.45).lineTo(-1.15, 1.4).lineTo(-0.55, 1.6);
    return [{ geometry: solid(shape, 0.4).rotateY(0.25) }];
  },

  towers: () => {
    const tower = (x: number, z: number, width: number, floors: number): Part[] =>
      Array.from({ length: floors }, (_, floor) => ({
        geometry: box(width, 0.13, width).translate(x, -1.9 + floor * 0.25, z),
      }));
    return [...tower(-1.25, 0.2, 0.95, 9), ...tower(0, -0.1, 1.15, 16), ...tower(1.3, 0.3, 0.9, 6)].map((part) => ({
      ...part,
      geometry: part.geometry.rotateY(0.6).rotateX(0.18),
    }));
  },

  cap: () => [
    { geometry: place(box(2.6, 0.12, 2.6), { turn: [0, PI / 4, 0], at: [0, 0.55, 0] }) },
    { geometry: cylinder(0.95, 1.02, 0.85).translate(0, 0, 0), brightness: 0.8 },
    { geometry: tube([vector(0, 0.64, 0), vector(1, 0.62, 0.5), vector(1.55, 0.4, 0.78), vector(1.58, -0.7, 0.8)], 0.035), density: 3 },
    { geometry: cylinder(0.06, 0.18, 0.5).translate(1.58, -0.9, 0.8), density: 2 },
  ].map((part) => ({ ...part, geometry: part.geometry.rotateX(0.42) })),

  play: () => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.62, -0.95).lineTo(1.05, 0).lineTo(-0.62, 0.95).lineTo(-0.62, -0.95);
    return [
      { geometry: solid(shape, 0.5), density: 1.3 },
      { geometry: ring(1.85, 0.11) },
      { geometry: ring(2.12, 0.025), density: 2 },
    ];
  },

  drop: () => {
    const profile = Array.from({ length: 40 }, (_, index) => {
      const t = index / 39;
      return new THREE.Vector2(1.55 * Math.sin(t * PI) * Math.pow(Math.sin((t * PI) / 2), 1.1), -(t - 0.5) * 3.9);
    });
    return [{ geometry: new THREE.LatheGeometry(profile, 48) }];
  },

  bag: () => [
    { geometry: new THREE.CylinderGeometry(1.35, 1.6, 2.4, 4, 1, false, PI / 4).toNonIndexed().scale(1, 1, 0.55).translate(0, -0.5, 0) },
    { geometry: ring(0.6, 0.06, PI).translate(0, 0.72, 0.3), density: 2.5 },
    { geometry: ring(0.6, 0.06, PI).translate(0, 0.72, -0.3), density: 2.5 },
  ].map((part) => ({ ...part, geometry: part.geometry.rotateY(0.4) })),

  pulse: () => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -1.65);
    shape.bezierCurveTo(-0.6, -1, -1.95, -0.3, -1.95, 0.65);
    shape.bezierCurveTo(-1.95, 1.75, -0.5, 1.95, 0, 0.95);
    shape.bezierCurveTo(0.5, 1.95, 1.95, 1.75, 1.95, 0.65);
    shape.bezierCurveTo(1.95, -0.3, 0.6, -1, 0, -1.65);
    const beat = [[-2.5, 0], [-1.1, 0], [-0.75, 0.35], [-0.4, -0.7], [0, 1.1], [0.4, -0.9], [0.7, 0.2], [1, 0], [2.5, 0]];
    return [
      { geometry: solid(shape, 0.5), density: 0.45, brightness: 0.75 },
      ...beat.slice(1).map(([x, y], index) => ({
        geometry: rod(vector(beat[index][0], beat[index][1], 0.55), vector(x, y, 0.55), 0.06),
        density: 3,
        brightness: 1.4,
      })),
    ];
  },

  camera: () => [
    { geometry: box(2.5, 1.7, 0.9).translate(-0.6, 0, 0) },
    { geometry: place(cylinder(0.42, 0.95, 1.15), { turn: [0, PI / 4, 0], scale: [1, 1, 0.7] }).rotateZ(PI / 2).translate(1.35, 0, 0) },
    { geometry: ring(0.5, 0.05).translate(-0.75, 0, 0.5), density: 3, brightness: 1.3 },
    { geometry: ball(0.2).translate(-0.75, 0, 0.5), density: 3, brightness: 1.3 },
  ].map((part) => ({ ...part, geometry: part.geometry.rotateY(-0.35) })),

  coin: () => [
    { geometry: place(cylinder(1.3, 1.3, 0.24), { turn: [PI / 2, 0, 0] }), density: 0.6 },
    { geometry: ring(1.12, 0.07).translate(0, 0, 0.14), density: 2, brightness: 1.2 },
    ...[1.75, 2.15, 2.55].map((radius) => ({
      geometry: place(ring(radius, 0.055, PI / 2.4), { turn: [0, 0, -PI / 4.8] }),
      density: 2,
    })),
  ].map((part) => ({ ...part, geometry: part.geometry.rotateY(-0.3).translate(-0.45, 0, 0) })),

  golf: () => {
    const swing = Array.from({ length: 14 }, (_, index) => {
      const angle = -PI * 0.42 + (index / 13) * PI * 1.35;
      return vector(Math.cos(angle) * 2.3, Math.sin(angle) * 2 + 0.1, Math.sin(angle * 1.3) * 0.7);
    });
    const dimpled = new THREE.IcosahedronGeometry(1.05, 24);
    const { position, normal } = dimpled.attributes;
    for (let i = 0; i < position.count; i++) {
      const point = new THREE.Vector3().fromBufferAttribute(position, i);
      const dent = Math.pow(Math.abs(Math.sin(point.x * 8.5) * Math.sin(point.y * 8.5) * Math.sin(point.z * 8.5 + 0.8)), 0.6);
      point.multiplyScalar(1 - dent * 0.09);
      position.setXYZ(i, point.x, point.y, point.z);
    }
    dimpled.computeVertexNormals();
    normal.needsUpdate = true;
    return [
      { geometry: dimpled, density: 1.2 },
      { geometry: cylinder(0.34, 0.05, 0.85).translate(0, -1.42, 0) },
      { geometry: tube(swing, 0.045), density: 2, brightness: 1.2 },
    ];
  },

  helix: () => {
    const at = (t: number) => vector(Math.cos(t * PI * 4.2) * 1.35, (t - 0.5) * 4, Math.sin(t * PI * 4.2) * 1.35);
    return [
      { geometry: tube(Array.from({ length: 40 }, (_, index) => at(index / 39)), 0.05), density: 1.4 },
      ...[0.02, 0.4, 0.62, 0.8, 0.98].map((t, index) => {
        const { x, y, z } = at(t);
        return { geometry: ball(0.2 + index * 0.045).translate(x, y, z), density: 1.5, brightness: 1.15 };
      }),
    ];
  },

  network: () => {
    const { position } = new THREE.IcosahedronGeometry(1.9, 1).attributes;
    const key = (point: THREE.Vector3) => point.toArray().map((value) => value.toFixed(2)).join();
    const points = new Map<string, THREE.Vector3>();
    const edges = new Map<string, Part>();
    for (let i = 0; i < position.count; i += 3) {
      const corners = [0, 1, 2].map((offset) => new THREE.Vector3().fromBufferAttribute(position, i + offset));
      corners.forEach((corner, index) => {
        const next = corners[(index + 1) % 3];
        points.set(key(corner), corner);
        edges.set([key(corner), key(next)].sort().join("|"), { geometry: rod(corner, next, 0.018), density: 2 });
      });
    }
    return [
      ...edges.values(),
      ...[...points.values()].map(({ x, y, z }) => ({ geometry: ball(0.12).translate(x, y, z), density: 1.6, brightness: 1.2 })),
    ];
  },

  plane: () => {
    const nose = [2.2, 0.55, 0];
    const wings = new THREE.BufferGeometry();
    const [left, right, keelLeft, keelRight, keel] = [[-1.9, 0.75, 1.5], [-1.9, 0.75, -1.5], [-1.6, 0.35, 0.3], [-1.6, 0.35, -0.3], [-1.35, -0.75, 0]];
    wings.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([nose, left, keelLeft, nose, keelRight, right, nose, keelLeft, keel, nose, keel, keelRight].flat(), 3),
    );
    wings.computeVertexNormals();
    return [{ geometry: wings.rotateX(0.75).rotateY(-0.35).rotateZ(0.22) }];
  },
};

export async function buildShape(name: ShapeName, count: number, aspect: number): Promise<Cloud> {
  return name === "portrait" ? samplePortrait(count) : sampleParts(builders[name](aspect), count);
}
