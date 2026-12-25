import type { Cloud } from "./sample";

const HEIGHT = 4.5;
/** Row in the photo where the collar starts. */
const COLLAR = 150;

/**
 * Turns the cut-out photo into particles: bright and detailed areas get more
 * of them, and the head and chest curve towards the viewer.
 */
export async function samplePortrait(count: number): Promise<Cloud> {
  const image = new Image();
  image.src = "/portrait.png";
  await image.decode();

  const { naturalWidth: width, naturalHeight: height } = image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);

  const luminance = new Float32Array(width * height);
  for (let i = 0; i < luminance.length; i++) {
    const [r, g, b, alpha] = data.subarray(i * 4, i * 4 + 4);
    luminance[i] = alpha < 128 ? -1 : (0.3 * r + 0.55 * g + 0.15 * b) / 255;
  }

  const running = new Float32Array(width * height);
  const tone = new Float32Array(width * height);
  let total = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const value = luminance[i];
      if (value >= 0) {
        const across = Math.max(0, luminance[i + 1]) - Math.max(0, luminance[i - 1]);
        const down = Math.max(0, luminance[i + width]) - Math.max(0, luminance[i - width]);
        const edge = Math.min(1, Math.hypot(across, down) * 5);
        // Stretch the contrast, so eyes and brows stay dark against the skin.
        const contrast = Math.pow(Math.min(1, Math.max(0, (value - 0.14) / 0.76)), 1.9);
        // Seams and lapels need outlining. On the face, that would blur the eyes.
        tone[i] = Math.min(1, contrast + (y > COLLAR ? edge * 0.34 : 0));
        total += (y > COLLAR ? 0.035 : 0.05) + Math.min(0.62, tone[i]);
      }
      running[i] = total;
    }
    running[y * width + width - 1] = total;
    running[(y + 1) * width] = total;
  }

  const cloud = new Float32Array(count * 4);
  const scale = HEIGHT / height;
  for (let n = 0; n < count; n++) {
    const target = Math.random() * total;
    let low = 0;
    let high = running.length - width - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (running[middle] < target) low = middle + 1;
      else high = middle;
    }
    const x = (low % width) + Math.random() - 0.5;
    const y = Math.floor(low / width) + Math.random() - 0.5;
    // Two soft bulges stand in for real depth: one for the head, one for the body.
    const head = Math.exp(-(((x - 196) / 75) ** 2) - ((y - 90) / 95) ** 2);
    const body = Math.exp(-(((x - 190) / 190) ** 2) - ((y - 380) / 230) ** 2);
    cloud.set(
      [(x - width / 2) * scale, (height / 2 - y) * scale, head * 0.95 + body * 0.6 - 0.5 + Math.random() * 0.03, 0.14 + tone[low] * 0.86],
      n * 4,
    );
  }
  return cloud;
}
