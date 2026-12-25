import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paint } from "@/art/motifs";
import { cabDoor, crate, crownPanel, doorPanel, grille, hub, sidePanel, stripes } from "./bodywork";

/** The truck faces +x and stands on y = 0. The cargo box runs from REAR to FRONT. */
const REAR = -3.6;
const FRONT = 1.3;
const FLOOR = 1.05;
const ROOF = 3.45;
const WIDTH = 2.4;
const NOSE = 3.0;

const enamel = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.42 });
const picture = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.42 });

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = object.receiveShadow = true;
  return object;
}

const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);

/** Many small copies of one shape. */
function scatter(geometry: THREE.BufferGeometry, material: THREE.Material, places: readonly THREE.Vector3[], colours?: readonly string[]) {
  const copies = new THREE.InstancedMesh(geometry, material, places.length);
  const slot = new THREE.Matrix4();
  const colour = new THREE.Color();
  places.forEach((place, index) => {
    copies.setMatrixAt(index, slot.makeTranslation(place.x, place.y, place.z));
    if (colours) copies.setColorAt(index, colour.set(colours[index % colours.length]));
  });
  copies.castShadow = true;
  return copies;
}

/** Points along a string that sags between two ends. */
function sag(from: THREE.Vector3, to: THREE.Vector3, depth: number, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const point = from.clone().lerp(to, t);
    point.y -= Math.sin(t * Math.PI) * depth;
    return point;
  });
}

export function createTruck(cargo: readonly string[]) {
  const colours = {
    red: enamel(paint.red),
    marigold: enamel(paint.marigold),
    green: enamel(paint.green),
    blue: enamel(paint.blue),
    pink: enamel(paint.pink),
    white: enamel(paint.white),
    black: enamel(paint.black),
    plain: enamel("#ffffff"),
    chrome: new THREE.MeshStandardMaterial({ color: "#e8ecee", metalness: 1, roughness: 0.18 }),
    glass: new THREE.MeshStandardMaterial({ color: "#12343f", metalness: 0.6, roughness: 0.08 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff6d8", emissive: "#ffd36b", emissiveIntensity: 0.7, roughness: 0.2 }),
  };
  const { red, marigold, green, blue, pink, white, black, plain, chrome, glass, lamp } = colours;
  const root = new THREE.Group();
  /** Everything above the wheels, so it can bounce on its springs. */
  const body = new THREE.Group();
  root.add(body);

  // Cargo box: open at the back, painted on both sides
  const length = FRONT - REAR;
  const middle = (FRONT + REAR) / 2;
  const height = ROOF - FLOOR;
  const side = picture(sidePanel());
  const inside = enamel("#8f120d");
  for (const z of [1, -1]) {
    const faces = [red, red, red, red, z > 0 ? side : inside, z > 0 ? inside : side];
    body.add(mesh(box(length, height, 0.09), faces, middle, (FLOOR + ROOF) / 2, (z * WIDTH) / 2));
    body.add(mesh(box(length + 0.1, 0.13, 0.14), marigold, middle, ROOF + 0.02, (z * WIDTH) / 2));
    body.add(mesh(box(length + 0.1, 0.16, 0.14), green, middle, FLOOR - 0.06, (z * WIDTH) / 2));
    const studs = Array.from({ length: 24 }, (_, index) => new THREE.Vector3(REAR + 0.1 + (index / 23) * (length - 0.2), ROOF + 0.02, z * (WIDTH / 2 + 0.08)));
    body.add(scatter(new THREE.SphereGeometry(0.045, 12, 8), plain, studs, [paint.white, paint.pink, paint.blue]));
  }
  body.add(mesh(box(length, 0.08, WIDTH), [red, red, blue, inside, red, red], middle, ROOF, 0));
  body.add(mesh(box(length, 0.1, WIDTH), inside, middle, FLOOR, 0));
  body.add(mesh(box(0.08, height, WIDTH), inside, FRONT, (FLOOR + ROOF) / 2, 0));

  // Back doors on hinges
  const doorArt = doorPanel();
  const doors = [-1, 1].map((sign) => {
    const map = doorArt.clone();
    map.repeat.set(0.5, 1);
    map.offset.set(sign < 0 ? 0 : 0.5, 0);
    const hinge = new THREE.Group();
    hinge.position.set(REAR, (FLOOR + ROOF) / 2, (sign * WIDTH) / 2);
    hinge.add(mesh(box(0.08, height, WIDTH / 2), [inside, picture(map), red, red, red, red], 0, 0, (-sign * WIDTH) / 4));
    hinge.add(mesh(box(0.05, 0.36, 0.05), chrome, -0.07, -0.62, -sign * (WIDTH / 2 - 0.09)));
    body.add(hinge);
    return { hinge, sign };
  });

  // Cargo, one crate per project
  cargo.forEach((title, index) => {
    const [column, row] = [index % 3, Math.floor(index / 3)];
    const label = picture(crate(title, index));
    const wood = enamel("#a8642c");
    const depth = 0.55 + ((index * 7) % 5) * 0.07;
    body.add(mesh(box(depth, 0.53, 0.7), [wood, label, wood, wood, wood, wood], -0.95 - row * 0.03 - depth / 2, FLOOR + 0.32 + row * 0.55, (column - 1) * 0.745));
  });
  const cabin = new THREE.PointLight("#ffd9a0", 0, 9, 1.2);
  cabin.position.set(REAR + 0.7, ROOF - 0.35, 0);
  body.add(cabin);

  // Cab
  const door = cabDoor();
  body.add(mesh(new RoundedBoxGeometry(NOSE - FRONT, 1.35, WIDTH, 4, 0.1), red, (NOSE + FRONT) / 2, 1.5, 0));
  body.add(mesh(new RoundedBoxGeometry(NOSE - FRONT - 0.12, 1.15, WIDTH - 0.08, 4, 0.1), green, (NOSE + FRONT) / 2 - 0.04, 2.65, 0));
  body.add(mesh(box(0.06, 0.78, 0.98), glass, NOSE - 0.1, 2.66, 0.53));
  body.add(mesh(box(0.06, 0.78, 0.98), glass, NOSE - 0.1, 2.66, -0.53));
  body.add(mesh(box(0.05, 0.86, 2.14), marigold, NOSE - 0.125, 2.66, 0));
  for (const z of [1, -1]) {
    body.add(mesh(box(0.95, 0.62, 0.05), glass, 2.25, 2.68, z * (WIDTH / 2 - 0.02)));
    body.add(mesh(box(1.07, 0.74, 0.04), marigold, 2.25, 2.68, z * (WIDTH / 2 - 0.03)));
    body.add(mesh(box(1.1, 1.0, 0.04), picture(door), 2.2, 1.62, z * (WIDTH / 2 + 0.01)));
    body.add(mesh(box(0.05, 0.4, 0.24), chrome, NOSE + 0.12, 2.6, z * (WIDTH / 2 + 0.2)));
    body.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(NOSE - 0.1, 2.3, z * 1.1), new THREE.Vector3(NOSE + 0.12, 2.5, z * 1.4)), 1, 0.02), black));
    const rimmed = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 32).rotateZ(Math.PI / 2);
    body.add(mesh(rimmed, chrome, NOSE + 0.04, 1.16, z * 0.88), mesh(new THREE.SphereGeometry(0.16, 24, 16).scale(0.45, 1, 1), lamp, NOSE + 0.09, 1.16, z * 0.88));
  }
  body.add(mesh(box(0.06, 0.8, 2.16), picture(grille()), NOSE + 0.01, 1.66, 0));
  body.add(mesh(box(0.22, 0.3, 2.62), picture(stripes()), NOSE + 0.13, 0.78, 0));
  body.add(mesh(box(0.14, 0.24, 2.4), picture(stripes()), REAR - 0.04, 0.78, 0));

  // Crown: an arched board standing over the cab
  const arch = new THREE.Shape();
  arch.moveTo(-1.42, 0).lineTo(1.42, 0).lineTo(1.42, 0.62);
  arch.quadraticCurveTo(1.05, 0.62, 0.95, 0.86).quadraticCurveTo(0.45, 0.86, 0, 1.28);
  arch.quadraticCurveTo(-0.45, 0.86, -0.95, 0.86).quadraticCurveTo(-1.05, 0.62, -1.42, 0.62).lineTo(-1.42, 0);
  const crownGeometry = new THREE.ExtrudeGeometry(arch, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  const { position, uv } = crownGeometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 2.9 + 0.5, position.getY(i) / 1.32);
  const crown = mesh(crownGeometry.rotateY(Math.PI / 2), [picture(crownPanel()), marigold], NOSE - 0.1, 3.2, 0);
  body.add(crown);
  // A plain back, so the lettering isn't seen in reverse.
  const crownBack = new THREE.Mesh(new THREE.ShapeGeometry(arch).rotateY(-Math.PI / 2), green);
  crownBack.position.set(NOSE - 0.14, 3.2, 0);
  body.add(crownBack);
  body.add(mesh(box(1.7, 0.12, 2.5), pink, 2.2, 3.26, 0));
  const finials = [[0, 4.56], [-0.95, 4.12], [0.95, 4.12], [-1.42, 3.9], [1.42, 3.9]].map(([z, y]) => new THREE.Vector3(NOSE - 0.04, y, z));
  body.add(scatter(new THREE.SphereGeometry(0.09, 20, 14), chrome, finials));

  // Marigold garlands, and black tassels to sweep away bad luck
  const garland = [
    ...sag(new THREE.Vector3(NOSE + 0.02, 3.18, -1.1), new THREE.Vector3(NOSE + 0.02, 3.18, 0), 0.3, 16),
    ...sag(new THREE.Vector3(NOSE + 0.02, 3.18, 0), new THREE.Vector3(NOSE + 0.02, 3.18, 1.1), 0.3, 16),
    ...sag(new THREE.Vector3(NOSE + 0.08, 2.05, -1.1), new THREE.Vector3(NOSE + 0.08, 2.05, 1.1), 0.55, 30),
  ];
  body.add(scatter(new THREE.IcosahedronGeometry(0.06, 1), plain, garland, [paint.marigold, "#ff7a00", paint.marigold, paint.red]));
  const tassels = [NOSE + 0.13, REAR - 0.04].flatMap((x) => Array.from({ length: 15 }, (_, index) => new THREE.Vector3(x, 0.5, -1.15 + index * 0.164)));
  body.add(scatter(new THREE.ConeGeometry(0.05, 0.34, 8), black, tassels));
  const lamps = Array.from({ length: 9 }, (_, index) => new THREE.Vector3(NOSE + 0.02, 3.3, -1.28 + index * 0.32));
  body.add(scatter(new THREE.SphereGeometry(0.05, 12, 8), lamp, lamps));

  // Chassis and wheels
  root.add(mesh(box(NOSE - REAR - 0.3, 0.24, 1.3), black, (NOSE + REAR) / 2, 0.76, 0));
  const tyre = new THREE.CylinderGeometry(0.56, 0.56, 0.36, 40);
  const hubArt = picture(hub());
  const wheels = [2.15, -1.55, -2.75].flatMap((x) =>
    [1, -1].map((z) => {
      const wheel = new THREE.Group().add(mesh(tyre, [black, hubArt, hubArt]));
      wheel.children[0].rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.56, z * 0.98);
      root.add(wheel);
      root.add(mesh(new THREE.TorusGeometry(0.68, 0.05, 8, 32, Math.PI), white, x, 0.6, z * 1.25));
      return wheel;
    }),
  );
  body.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 24).rotateZ(Math.PI / 2), blue, -0.1, 0.78, 0.95));

  return {
    root,
    body,
    roll(distance: number) {
      wheels.forEach((wheel) => (wheel.rotation.z = -distance / 0.56));
    },
    /** 0 is shut, 1 is wide open. */
    openDoors(amount: number) {
      doors.forEach(({ hinge, sign }) => (hinge.rotation.y = -sign * amount * 2.1));
      cabin.intensity = amount * 3.5;
    },
  };
}
