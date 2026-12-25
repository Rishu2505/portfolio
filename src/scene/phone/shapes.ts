import * as THREE from "three";

export const WIDTH = 1.5;
export const HEIGHT = 3.14;
export const RADIUS = 0.25;

export function roundedRect(width: number, height: number, radius: number, Path: typeof THREE.Shape | typeof THREE.Path = THREE.Shape) {
  const [x, y] = [width / 2, height / 2];
  const path = new Path();
  path.moveTo(-x + radius, -y);
  path.lineTo(x - radius, -y).absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
  path.lineTo(x, y - radius).absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  path.lineTo(-x + radius, y).absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  path.lineTo(-x, -y + radius).absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return path as THREE.Shape;
}

/** A rounded slab, centred on z, with softened edges so it catches the light. */
export function slab(shape: THREE.Shape, depth: number, bevel = Math.min(0.012, depth / 3)) {
  return new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments: 20,
  }).translate(0, 0, -depth / 2 + bevel);
}

/** A flat rounded face whose texture coordinates run from 0 to 1. */
export function face(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(width, height, radius), 20);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  return geometry;
}
