import * as THREE from "three";

const COLUMNS = 61;

/** Speech as a row of columns that rise and fall out of the water. */
export function createVoice(metal: THREE.Material) {
  const root = new THREE.Group();
  const columns = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.115, 0.115, 1, 20).translate(0, 0.5, 0), metal, COLUMNS);
  columns.frustumCulled = false;
  root.add(columns);
  const place = new THREE.Object3D();
  return {
    root,
    update(time: number) {
      for (let index = 0; index < COLUMNS; index++) {
        const along = index / (COLUMNS - 1) - 0.5;
        const envelope = Math.exp(-along * along * 9);
        const speech = Math.abs(Math.sin(index * 0.61 + time * 0.9) * Math.sin(index * 0.23 - time * 0.55) + Math.sin(index * 1.37 + time * 1.4) * 0.35);
        place.position.set(along * 15, -0.3, Math.cos(along * Math.PI) * -2.2);
        place.scale.set(1, 0.7 + envelope * (0.9 + speech * 6.4), 1);
        place.updateMatrix();
        columns.setMatrixAt(index, place.matrix);
      }
      columns.instanceMatrix.needsUpdate = true;
    },
  };
}
