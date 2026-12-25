import * as THREE from "three";


/** A flat band with softly rounded edges, so it catches a thin line of light. */
function band(radius: number, width: number, depth: number) {
  const corner = Math.min(width, depth) * 0.28;
  const shape = new THREE.Path();
  const [w, d] = [width / 2, depth / 2];
  shape.moveTo(-w + corner, -d).lineTo(w - corner, -d).quadraticCurveTo(w, -d, w, -d + corner).lineTo(w, d - corner).quadraticCurveTo(w, d, w - corner, d);
  shape.lineTo(-w + corner, d).quadraticCurveTo(-w, d, -w, d - corner).lineTo(-w, -d + corner).quadraticCurveTo(-w, -d, -w + corner, -d);
  const points = shape.getPoints(5).map(({ x, y }) => new THREE.Vector2(radius + x, y));
  return new THREE.LatheGeometry(points, 160).rotateX(Math.PI / 2);
}

/** Nested rings standing in the water. */
export function createRings(material: THREE.Material, count: number) {
  const root = new THREE.Group();
  const rings = Array.from({ length: count }, (_, index) => {
    const mesh = new THREE.Mesh(band(8 - index * 0.74, 0.3, 0.62), material);
    root.add(mesh);
    return mesh;
  });
  return {
    root,
    /** `order` 1 lines the rings up; 0 lets them turn like a gyroscope. */
    update(time: number, order: number) {
      const loose = 1 - order;
      rings.forEach((ring, index) => {
        const phase = time * (0.16 + index * 0.012) + index * 0.55;
        ring.rotation.x = Math.sin(phase) * 0.95 * loose;
        ring.rotation.y = Math.sin(phase * 0.8 + 1.3) * 1.15 * loose;
      });
    },
  };
}
