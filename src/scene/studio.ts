import * as THREE from "three";

/** Softboxes around the truck, baked into the reflections every material uses. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#8d989d");
  const panel = (width: number, height: number, strength: number, position: [number, number, number]) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(strength, strength, strength), side: THREE.DoubleSide });
    const softbox = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    softbox.position.set(...position);
    softbox.lookAt(0, 0, 0);
    room.add(softbox);
  };
  panel(5, 9, 9, [-8, 3, 5]);
  panel(2, 10, 7, [8, 1, 4]);
  panel(9, 5, 5, [0, 9, 1]);
  panel(8, 3, 2.5, [0, -8, 4]);
  panel(6, 6, 4, [2, 3, -9]);
  panel(9, 9, 0.05, [3, -2, 9]);

  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.03).texture;
  generator.dispose();

  const sun = new THREE.DirectionalLight("#fff3d6", 2.6);
  sun.position.set(6, 12, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  return { environment, sun };
}
