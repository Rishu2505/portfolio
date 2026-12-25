import * as THREE from "three";

const COUNT = 16;
const SPACING = 3.1;

/** Frames of film in a slow twist, to fly through. */
export function createFrames(metal: THREE.Material) {
  const [width, height, edge] = [11.6, 6.5, 0.2];
  const outline = (w: number, h: number) => new THREE.Shape().moveTo(-w / 2, -h / 2).lineTo(w / 2, -h / 2).lineTo(w / 2, h / 2).lineTo(-w / 2, h / 2).closePath();
  const shape = outline(width, height);
  shape.holes.push(outline(width - edge * 2, height - edge * 2));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 });
  const frames = new THREE.InstancedMesh(geometry, metal, COUNT);
  frames.frustumCulled = false;
  const root = new THREE.Group().add(frames);
  const place = new THREE.Object3D();
  return {
    root,
    length: COUNT * SPACING,
    update(time: number) {
      for (let index = 0; index < COUNT; index++) {
        place.position.set(0, 3.9, -index * SPACING);
        place.rotation.z = index * 0.13 + Math.sin(time * 0.22 + index * 0.24) * 0.14;
        place.updateMatrix();
        frames.setMatrixAt(index, place.matrix);
      }
      frames.instanceMatrix.needsUpdate = true;
    },
  };
}
