import * as THREE from "three";
import { clamp } from "../math";
import { circuit, engraving } from "./artwork";
import { createDisplayMaterial } from "./display";
import { face, HEIGHT, RADIUS, roundedRect, slab, WIDTH } from "./shapes";

const DEPTH = 0.18;
const LAYERS = 7;
/** Where each layer sits when the phone is closed, front to back. */
const seats = [0.088, 0.07, 0.045, 0.0, 0.0, -0.05, -0.088];
/** How far a removed layer travels, enough to leave the screen. */
const CLEAR = 4.6;

const ORANGE = "#ff5a1c";

type Material = THREE.Material | THREE.Material[];
const mesh = (geometry: THREE.BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = object.receiveShadow = true;
  return object;
};
const group = (...children: THREE.Object3D[]) => new THREE.Group().add(...children);
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const disc = (radius: number, depth: number) => new THREE.CylinderGeometry(radius, radius, depth, 48).rotateX(Math.PI / 2);

function createMaterials(environment: THREE.Texture) {
  const metal = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
  return {
    body: new THREE.MeshPhysicalMaterial({ color: ORANGE, metalness: 0.75, roughness: 0.34, clearcoat: 0.3 }),
    back: new THREE.MeshPhysicalMaterial({ color: ORANGE, metalness: 0.15, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    band: new THREE.MeshStandardMaterial({ color: "#ffb08c", roughness: 0.6 }),
    steel: metal("#c3cbd0", 0.36),
    silver: metal("#eef1f2", 0.22),
    copper: metal("#e08a4f", 0.28),
    gold: metal("#e9b64c", 0.3),
    black: new THREE.MeshStandardMaterial({ color: "#15191c", roughness: 0.5 }),
    battery: new THREE.MeshStandardMaterial({ color: "#23292d", roughness: 0.62 }),
    film: new THREE.MeshStandardMaterial({ color: "#1d2327", roughness: 0.7 }),
    part: new THREE.MeshStandardMaterial({ color: "#c9b28f", roughness: 0.6 }),
    board: new THREE.MeshPhysicalMaterial({ map: circuit(), roughness: 0.45, clearcoat: 0.5 }),
    lens: new THREE.MeshPhysicalMaterial({ color: "#0a1026", roughness: 0.04, metalness: 0.3, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8 }),
    tint: new THREE.MeshStandardMaterial({ color: "#a9c4cf", transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }),
    // Black with additive colour leaves only the reflections, as real glass does.
    sheen: new THREE.MeshPhysicalMaterial({
      color: "#000",
      roughness: 0.06,
      // Set here as well as on the scene, because only then does the strength apply.
      envMap: environment,
      envMapIntensity: 0.1,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
    }),
  };
}

/** Parts that light up when a project uses them, and where to find them. */
export const parts = {
  touchscreen: { at: [0, 0.1, 0.1], layer: 0 },
  selfie: { at: [0.1, HEIGHT / 2 - 0.2, 0.1], layer: 0 },
  processor: { at: [-0.12, 1.16, 0.08], layer: 3 },
  radio: { at: [0.42, 1.16, 0.07], layer: 3 },
  graphics: { at: [-0.48, 0.62, 0.07], layer: 3 },
  secure: { at: [-0.48, 0.14, 0.07], layer: 3 },
  motion: { at: [-0.48, -0.3, 0.07], layer: 3 },
  battery: { at: [0.22, -0.2, 0.06], layer: 3 },
  microphone: { at: [0.3, -HEIGHT / 2, 0], layer: 4 },
  coil: { at: [0, -0.1, -0.02], layer: 5 },
  camera: { at: [0.42, 1.2, -0.12], layer: 6 },
} as const satisfies Record<string, { at: readonly [number, number, number]; layer: number }>;

export type PartName = keyof typeof parts;

export function createPhone(environment: THREE.Texture) {
  const materials = createMaterials(environment);
  const display = createDisplayMaterial();
  const chips = new Map<PartName, THREE.MeshStandardMaterial>();

  const chip = (name: PartName, label: string, size: number) => {
    const material = new THREE.MeshStandardMaterial({
      map: engraving(label, 256, 256, "#e9eef0", "#1a1f23"),
      roughness: 0.42,
      emissive: ORANGE,
      emissiveIntensity: 0,
    });
    chips.set(name, material);
    const [x, y] = parts[name].at;
    return group(
      mesh(slab(roundedRect(size + 0.05, size + 0.05, 0.02), 0.02), materials.gold, x, y, 0.028),
      mesh(slab(roundedRect(size, size, 0.02), 0.05), materials.black, x, y, 0.045),
      mesh(face(size, size, 0.02), material, x, y, 0.0715),
    );
  };

  const outline = roundedRect(WIDTH, HEIGHT, RADIUS);
  const inner = roundedRect(WIDTH - 0.05, HEIGHT - 0.05, RADIUS - 0.025);

  // 1. Cover glass
  const rim = roundedRect(WIDTH - 0.05, HEIGHT - 0.05, RADIUS - 0.025);
  rim.holes.push(roundedRect(WIDTH - 0.09, HEIGHT - 0.09, RADIUS - 0.045, THREE.Path));
  const glass = group(
    mesh(slab(rim, 0.016), materials.black),
    mesh(face(WIDTH - 0.08, HEIGHT - 0.08, RADIUS - 0.04), materials.tint, 0, 0, 0.004),
    mesh(face(WIDTH - 0.06, HEIGHT - 0.06, RADIUS - 0.03), materials.sheen, 0, 0, 0.009),
  );
  glass.children.forEach((child) => (child.castShadow = false));

  // 2. Display, with the front camera
  const island = roundedRect(0.4, 0.115, 0.057);
  const screen = group(
    mesh(slab(inner, 0.02), materials.black),
    mesh(face(WIDTH - 0.1, HEIGHT - 0.1, RADIUS - 0.05), display.material, 0, 0, 0.0105),
    mesh(new THREE.ShapeGeometry(island, 16), materials.black, 0, HEIGHT / 2 - 0.2, 0.012),
    mesh(new THREE.SphereGeometry(0.036, 24, 16).scale(1, 1, 0.3), materials.lens, 0.13, HEIGHT / 2 - 0.2, 0.013),
    mesh(box(0.5, 0.9, 0.012), materials.copper, 0.1, -0.7, -0.014),
  );

  // 3. Steel bracket
  const bracket = roundedRect(WIDTH - 0.12, HEIGHT - 0.12, RADIUS - 0.06);
  for (const [x, y, width, height] of [[-0.38, 0.9, 0.3, 0.42], [0.25, 0.95, 0.5, 0.3], [0.2, -0.25, 0.62, 1.4], [-0.44, -0.2, 0.2, 1.1]]) {
    const hole = roundedRect(width, height, 0.06, THREE.Path);
    bracket.holes.push(new THREE.Path(hole.getPoints(8).map((point) => point.add(new THREE.Vector2(x, y)))));
  }
  const shield = group(mesh(slab(bracket, 0.02), materials.steel));

  // 4. Logic board, battery, speaker and haptics
  const boardShape = new THREE.Shape(
    [[-0.68, -0.85], [-0.27, -0.85], [-0.27, 0.86], [0.66, 0.86], [0.66, 1.42], [-0.68, 1.42]].map(([x, y]) => new THREE.Vector2(x, y)),
  );
  const boardGeometry = slab(boardShape, 0.035, 0.006);
  const { position, uv } = boardGeometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 1.4 + 0.5, position.getY(i) / 2.8 + 0.4);
  const smalls = new THREE.InstancedMesh(box(0.028, 0.016, 0.018), materials.part, 260);
  const taken = [[-0.12, 1.16, 0.25], [0.42, 1.16, 0.19], [-0.48, 0.62, 0.19], [-0.48, 0.14, 0.17], [-0.48, -0.3, 0.17]];
  const slot = new THREE.Matrix4();
  for (let i = 0; i < smalls.count; ) {
    const x = -0.65 + Math.random() * 1.28;
    const y = -0.82 + Math.random() * 2.2;
    const onBoard = x < -0.3 || y > 0.9;
    if (!onBoard || taken.some(([a, b, reach]) => Math.max(Math.abs(x - a), Math.abs(y - b)) < reach)) continue;
    slot.makeRotationZ(Math.random() > 0.5 ? Math.PI / 2 : 0).setPosition(Math.round(x * 40) / 40, Math.round(y * 40) / 40, 0.026);
    smalls.setMatrixAt(i++, slot);
  }
  smalls.receiveShadow = true;
  const batteryLabel = new THREE.MeshStandardMaterial({ map: engraving("Since 2016", 512, 512, "#f2f5f6"), transparent: true, roughness: 0.6 });
  const core = group(
    mesh(boardGeometry, materials.board),
    smalls,
    chip("processor", "Genio", 0.4),
    chip("radio", "Meetn", 0.28),
    chip("graphics", "Anova Golf", 0.28),
    chip("secure", "Lukoil", 0.24),
    chip("motion", "Fleet Sweat", 0.24),
    mesh(slab(roundedRect(0.86, 1.95, 0.05), 0.1), materials.battery, 0.22, -0.2, 0.0),
    mesh(new THREE.PlaneGeometry(0.7, 0.7), batteryLabel, 0.22, -0.2, 0.0515),
    mesh(box(0.86, 0.05, 0.104), materials.gold, 0.22, 0.72, 0),
    mesh(slab(roundedRect(0.5, 0.26, 0.04), 0.09), materials.silver, -0.36, -1.32, 0),
    mesh(slab(roundedRect(0.6, 0.26, 0.04), 0.09), materials.black, 0.3, -1.32, 0),
    ...[-0.12, 0, 0.12].map((x) => mesh(disc(0.02, 0.01), materials.gold, 0.3 + x, -1.32, 0.048)),
  );

  // 5. Metal frame, with buttons, port and microphone
  outline.holes.push(roundedRect(WIDTH - 0.08, HEIGHT - 0.08, RADIUS - 0.04, THREE.Path));
  const edge = (radius: number, x: number) =>
    mesh(new THREE.CylinderGeometry(radius, radius, 0.012, 20), materials.black, x, -HEIGHT / 2 - 0.0005, 0);
  const port = slab(roundedRect(0.24, 0.07, 0.034), 0.012).rotateX(Math.PI / 2);
  const button = (x: number, y: number, length: number) => mesh(slab(roundedRect(0.06, length, 0.03), 0.03).rotateY(Math.PI / 2), materials.body, x, y, 0);
  const frame = group(
    mesh(slab(outline, DEPTH, 0.015), materials.body),
    mesh(port, materials.black, 0, -HEIGHT / 2 - 0.0005, 0),
    ...[0.3, 0.37, 0.44, -0.3, -0.37, -0.44].map((x) => edge(0.02, x)),
    button(WIDTH / 2 + 0.006, 0.45, 0.42),
    button(-WIDTH / 2 - 0.006, 0.62, 0.24),
    button(-WIDTH / 2 - 0.006, 0.3, 0.24),
    ...[1.1, -1.1].flatMap((y) => [-1, 1].map((side) => mesh(box(0.006, 0.03, DEPTH - 0.03), materials.band, (side * WIDTH) / 2, y, 0))),
  );

  // 6. Charging and NFC coil
  const spiral = Array.from({ length: 700 }, (_, index) => {
    const t = index / 699;
    const angle = t * Math.PI * 2 * 11;
    return new THREE.Vector3(Math.cos(angle) * (0.2 + t * 0.36), Math.sin(angle) * (0.2 + t * 0.36) - 0.1, -0.012);
  });
  const loop = roundedRect(1.26, 1.5, 0.12).getPoints(12);
  const nfc = [0, 0.035, 0.07].map(
    (inset) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(loop.map(({ x, y }) => new THREE.Vector3(x * (1 - inset), y * (1 - inset) - 0.1, -0.012)), true),
        220,
        0.007,
        6,
        true,
      ),
  );
  const coil = group(
    mesh(slab(roundedRect(1.34, 1.6, 0.14), 0.012), materials.film, 0, -0.1, 0),
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 1400, 0.0125, 6), materials.copper),
    ...nfc.map((geometry) => mesh(geometry, materials.gold)),
  );

  // 7. Back glass and cameras
  const lens = (x: number, y: number) =>
    group(
      mesh(disc(0.17, 0.07), materials.body, x, y, -0.075),
      mesh(disc(0.15, 0.074), materials.black, x, y, -0.077),
      mesh(new THREE.TorusGeometry(0.105, 0.012, 12, 48), materials.steel, x, y, -0.112),
      mesh(new THREE.SphereGeometry(0.095, 40, 24).scale(1, 1, 0.35), materials.lens, x, y, -0.104),
      mesh(new THREE.TorusGeometry(0.15, 0.008, 12, 64), materials.silver, x, y, -0.112),
    );
  const nameplate = mesh(
    new THREE.PlaneGeometry(0.8, 0.8).rotateY(Math.PI),
    new THREE.MeshStandardMaterial({ map: engraving("Mukesh Kumar", 512, 512, "#ffd9c7"), transparent: true, metalness: 0.4, roughness: 0.3 }),
    0,
    -0.35,
    -0.0125,
  );
  const cameras = [[0.42, 1.2], [0.42, 0.78], [0.02, 0.99]];
  const back = group(
    mesh(slab(inner, 0.024), materials.back),
    mesh(slab(roundedRect(0.92, 0.92, 0.22), 0.05, 0.02), materials.back, 0.22, 0.99, -0.024),
    ...cameras.map(([x, y]) => lens(x, y)),
    mesh(disc(0.05, 0.012), materials.band, -0.1, 1.27, -0.052),
    nameplate,
  );

  const layers = [glass, screen, shield, core, frame, coil, back];
  const root = group(...layers);

  return {
    root,
    display,
    chips,
    /** Geometry for the simpler phones that join this one for a group shot. */
    shell: { body: slab(roundedRect(WIDTH, HEIGHT, RADIUS), DEPTH, 0.03), screen: face(WIDTH - 0.1, HEIGHT - 0.1, RADIUS - 0.05), material: materials.body, border: materials.black, sheen: materials.sheen },
    /**
     * `spread` opens the phone like a concertina. `front` and `rear` count the
     * layers taken off each side.
     */
    arrange(spread: number, front: number, rear: number) {
      // Glass only needs a tint once it stands apart from the screen.
      materials.tint.opacity = clamp(spread * 0.5, 0, 0.16);
      layers.forEach((layer, index) => {
        const lifted = clamp(front - index) || clamp(rear - (LAYERS - 1 - index));
        const eased = lifted * lifted * (3 - 2 * lifted);
        layer.position.set(0, eased * CLEAR, seats[index] + ((LAYERS - 1) / 2 - index) * spread + eased * (front > rear ? 0.25 : -0.25));
        layer.rotation.x = eased * (front > rear ? -0.5 : 0.5);
        layer.visible = lifted < 0.995;
      });
    },
    /** Current position of a part inside the phone, following its layer. `tip` finds the top edge of a chip. */
    locate(name: PartName, out: THREE.Vector3, tip = false) {
      const { at, layer } = parts[name];
      return out.set(at[0], at[1] + (tip && chips.has(name) ? 0.14 : 0), at[2] + layers[layer].position.z - seats[layer]);
    },
  };
}
