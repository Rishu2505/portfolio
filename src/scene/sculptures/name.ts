import * as THREE from "three";

const LAYERS = 30;
const LETTER_HEIGHT = 3.1;

/** Words as solid letters standing in the water, cut from many thin sheets. */
export function createName(lines: readonly string[], renderer: THREE.WebGLRenderer) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  const size = lines.length > 1 ? 300 : 260;
  context.font = `${size}px ${family}`;
  const width = Math.max(...lines.map((line) => context.measureText(line).width)) + 40;
  const lineHeight = size * 0.98;
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(lineHeight * lines.length);
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = `${size}px ${family}`;
  context.fillStyle = "#fff";
  context.textAlign = "center";
  lines.forEach((line, index) => context.fillText(line, canvas.width / 2, lineHeight * (index + 0.86)));

  const shape = new THREE.CanvasTexture(canvas);
  shape.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const height = (LETTER_HEIGHT / 0.7) * lines.length;
  const sheet = new THREE.PlaneGeometry((height * canvas.width) / canvas.height, height).translate(0, height / 2, 0);
  const cut = { alphaMap: shape, alphaTest: 0.5, alphaToCoverage: true, metalness: 1 };
  const side = new THREE.InstancedMesh(sheet, new THREE.MeshStandardMaterial({ ...cut, color: "#22394d", roughness: 0.35 }), LAYERS);
  const slot = new THREE.Matrix4();
  for (let index = 0; index < LAYERS; index++) side.setMatrixAt(index, slot.makeTranslation(0, 0, -0.013 * (index + 1)));
  const face = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ ...cut, color: "#33506a", roughness: 0.2 }));
  const root = new THREE.Group().add(face, side);
  return { root, height, width: (height * canvas.width) / canvas.height };
}
