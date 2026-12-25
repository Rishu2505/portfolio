import * as THREE from "three";

/** A soft round dot, used for stars, snow, constellation nodes and the sun. */
export function createDotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.18, "rgba(255,255,255,0.9)");
  gradient.addColorStop(0.45, "rgba(255,255,255,0.22)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

/** Draws text to a texture in the site's own typeface. */
export function createTextTexture(text: string, { size, weight, padding = 0.2 }: { size: number; weight: number; padding?: number }) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  const font = `${weight} ${size}px ${getComputedStyle(document.body).fontFamily}`;
  context.font = font;
  const metrics = context.measureText(text);
  const pad = size * padding;
  canvas.width = Math.ceil(metrics.width + pad * 2);
  canvas.height = Math.ceil(metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent + pad * 2);
  context.font = font;
  context.fillStyle = "#fff";
  context.fillText(text, pad, pad + metrics.actualBoundingBoxAscent);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: canvas.width / canvas.height };
}
