import * as THREE from "three";

const APPS = 8;

/** Eight spheres around one: eight apps sharing a single codebase. */
export function createPlanets(metal: THREE.Material) {
  const root = new THREE.Group();
  const geometry = new THREE.SphereGeometry(1, 64, 48);
  const core = new THREE.Mesh(geometry, metal);
  core.scale.setScalar(2.1);
  core.position.y = 4;
  const apps = Array.from({ length: APPS }, (_, index) => {
    const mesh = new THREE.Mesh(geometry, metal);
    mesh.scale.setScalar(0.52 + (index % 3) * 0.13);
    return mesh;
  });
  root.add(core, ...apps);
  return {
    root,
    update(time: number) {
      core.position.y = 4 + Math.sin(time * 0.5) * 0.12;
      apps.forEach((app, index) => {
        const angle = time * 0.16 + (index / APPS) * Math.PI * 2;
        app.position.set(Math.cos(angle) * 5.3, 4 + Math.sin(angle + 0.6) * 2.1 + Math.sin(time * 0.7 + index * 2) * 0.12, Math.sin(angle) * 4.4);
      });
    },
  };
}
