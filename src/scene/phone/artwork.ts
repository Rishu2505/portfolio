import * as THREE from "three";

const fontFamily = () => getComputedStyle(document.body).fontFamily;

/** Draws a texture on a 2D canvas. */
function paint(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Sets the font to the largest size at which every line fits. */
function fitText(context: CanvasRenderingContext2D, lines: string[], width: number, largest: number) {
  context.font = `700 ${largest}px ${fontFamily()}`;
  const widest = Math.max(...lines.map((line) => context.measureText(line).width));
  const size = Math.min(largest, (largest * width) / widest);
  context.font = `700 ${size}px ${fontFamily()}`;
  return size;
}

/** Text engraved on a part. */
export const engraving = (text: string, width: number, height: number, colour: string, ground?: string) =>
  paint(width, height, (context) => {
    if (ground) {
      context.fillStyle = ground;
      context.fillRect(0, 0, width, height);
    }
    const lines = text.split(" ");
    const size = fitText(context, lines, width * 0.8, height * 0.34);
    context.fillStyle = colour;
    context.textAlign = "center";
    context.textBaseline = "middle";
    lines.forEach((line, index) => context.fillText(line, width / 2, height / 2 + (index - (lines.length - 1) / 2) * size * 1.05));
  });

/** A title filling the phone's screen, or a photo standing in front of it. */
export const screenCard = (title: string, ground: string, ink: string, photo?: HTMLImageElement) =>
  paint(660, 1448, (context) => {
    context.fillStyle = ground;
    context.fillRect(0, 0, 660, 1448);
    context.fillStyle = ink;
    const lines = title.split(" ");
    const size = fitText(context, lines, 560, 260);
    const top = photo ? 400 : 1330 - (lines.length - 1) * size;
    lines.forEach((line, index) => context.fillText(line, 50, top + index * size));
    if (photo) {
      const height = 980;
      const width = (height * photo.naturalWidth) / photo.naturalHeight;
      context.drawImage(photo, 330 - width / 2, 1448 - height, width, height);
    }
  });

/** Copper traces and pads under the solder mask. */
export const circuit = () =>
  paint(512, 1024, (context) => {
    context.fillStyle = "#0b5a43";
    context.fillRect(0, 0, 512, 1024);
    context.lineWidth = 3;
    for (let i = 0; i < 150; i++) {
      let [x, y] = [Math.round(Math.random() * 42) * 12, Math.round(Math.random() * 85) * 12];
      context.strokeStyle = Math.random() > 0.3 ? "#138061" : "#0a4a38";
      context.beginPath();
      context.moveTo(x, y);
      for (let bend = 0; bend < 3; bend++) {
        const length = (Math.floor(Math.random() * 5) + 1) * 12 * (Math.random() > 0.5 ? 1 : -1);
        if (bend % 2) x += length;
        else y += length;
        context.lineTo(x, y);
        x += 12;
        y += 12;
        context.lineTo(x, y);
      }
      context.stroke();
      context.fillStyle = "#d9a441";
      context.beginPath();
      context.arc(x, y, 4, 0, Math.PI * 2);
      context.fill();
    }
  });
