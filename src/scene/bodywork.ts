import * as THREE from "three";
import { eye, lotus, paint, peacock, rosette, type Layer } from "@/art/motifs";

const { red, marigold, green, blue, sky, pink, white, black } = paint;
type Context = CanvasRenderingContext2D;

const displayFont = () => getComputedStyle(document.documentElement).getPropertyValue("--font-display");

/** Paints a panel on a 2D canvas and hands it back as a texture. */
function panel(width: number, height: number, draw: (context: Context) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function motif(context: Context, layers: readonly Layer[], x: number, y: number, size: number, flip = false) {
  context.save();
  context.translate(x, y);
  context.scale((flip ? -size : size) / 200, size / 200);
  context.lineJoin = context.lineCap = "round";
  for (const { d, fill, stroke, width = 1 } of layers) {
    const path = new Path2D(d);
    if (fill !== "none") {
      context.fillStyle = fill;
      context.fill(path);
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = width;
      context.stroke(path);
    }
  }
  context.restore();
}

/** Sign-painter's lettering: a deep shade, an outline, then the face. */
function lettering(context: Context, text: string, x: number, y: number, size: number, room: number, face: string = white, shade: string = red) {
  context.font = `${size}px ${displayFont()}`;
  const fitted = Math.min(size, (size * room) / context.measureText(text).width);
  context.font = `${fitted}px ${displayFont()}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineJoin = "round";
  context.lineWidth = fitted * 0.13;
  context.strokeStyle = context.fillStyle = black;
  const depth = Math.round(fitted * 0.11);
  for (let i = depth; i >= 0; i--) {
    context.strokeStyle = i > depth * 0.8 ? black : shade;
    context.strokeText(text, x + i, y + i);
  }
  context.lineWidth = fitted * 0.05;
  context.strokeStyle = black;
  context.strokeText(text, x, y);
  context.fillStyle = face;
  context.fillText(text, x, y);
}

function border(context: Context, x: number, y: number, width: number, height: number, thickness: number, ground: string, dot: string) {
  context.fillStyle = black;
  context.fillRect(x, y, width, height);
  context.fillStyle = ground;
  context.fillRect(x + 5, y + 5, width - 10, height - 10);
  context.fillStyle = dot;
  const along = (length: number, place: (t: number) => [number, number]) => {
    const count = Math.round(length / (thickness * 1.3));
    for (let i = 0; i <= count; i++) {
      const [px, py] = place(i / count);
      context.beginPath();
      context.arc(px, py, thickness * 0.33, 0, Math.PI * 2);
      context.fill();
    }
  };
  const [near, right, bottom] = [thickness / 2, x + width - thickness / 2, y + height - thickness / 2];
  along(width - thickness, (t) => [x + near + t * (width - thickness), y + near]);
  along(width - thickness, (t) => [x + near + t * (width - thickness), bottom]);
  along(height - thickness, (t) => [x + near, y + near + t * (height - thickness)]);
  along(height - thickness, (t) => [right, y + near + t * (height - thickness)]);
}

function field(context: Context, x: number, y: number, width: number, height: number, colour: string) {
  context.fillStyle = black;
  context.fillRect(x, y, width, height);
  context.fillStyle = white;
  context.fillRect(x + 5, y + 5, width - 10, height - 10);
  context.fillStyle = colour;
  context.fillRect(x + 13, y + 13, width - 26, height - 26);
}

/** A little scene of snow peaks, pines and a sun, as on many hill trucks. */
function mountains(context: Context, x: number, y: number, width: number, height: number) {
  context.save();
  context.beginPath();
  context.rect(x + 13, y + 13, width - 26, height - 26);
  context.clip();
  context.fillStyle = sky;
  context.fillRect(x, y, width, height);
  motif(context, rosette(marigold, red, white), x + width * 0.72, y + height * 0.3, height * 0.42);
  for (const [centre, top, half] of [[0.25, 0.22, 0.34], [0.62, 0.36, 0.36], [0.95, 0.28, 0.3]]) {
    const peak = (scale: number) => {
      context.beginPath();
      context.moveTo(x + width * centre, y + height * top);
      context.lineTo(x + width * (centre + half * scale), y + height * (top + 0.62 * scale));
      if (scale < 1) {
        context.lineTo(x + width * (centre + 0.03), y + height * (top + 0.1));
        context.lineTo(x + width * (centre - 0.03), y + height * (top + 0.17));
      }
      context.lineTo(x + width * (centre - half * scale), y + height * (top + 0.62 * scale));
      context.closePath();
      context.stroke();
      context.fill();
    };
    context.strokeStyle = black;
    context.lineWidth = 6;
    context.fillStyle = blue;
    peak(1);
    context.fillStyle = white;
    peak(0.34);
  }
  context.fillStyle = green;
  context.fillRect(x, y + height * 0.78, width, height);
  for (let i = 0; i < 7; i++) {
    const [px, py] = [x + width * (0.08 + i * 0.145), y + height * (0.86 - (i % 2) * 0.05)];
    context.beginPath();
    context.moveTo(px, py - height * 0.24);
    context.lineTo(px + width * 0.05, py);
    context.lineTo(px - width * 0.05, py);
    context.closePath();
    context.fillStyle = "#014f2d";
    context.fill();
    context.stroke();
  }
  context.restore();
}

/** Both long sides of the cargo box. */
export const sidePanel = () =>
  panel(2048, 960, (context) => {
    border(context, 0, 0, 2048, 960, 64, red, marigold);
    context.fillStyle = blue;
    context.fillRect(64, 64, 1920, 832);
    field(context, 84, 84, 1880, 330, pink);
    lettering(context, "Mukesh Kumar", 1018, 246, 270, 1240, marigold, "#7a0b3f");
    motif(context, rosette(marigold, red, white), 236, 249, 260);
    motif(context, rosette(marigold, red, white), 1812, 249, 260);
    field(context, 84, 434, 560, 442, marigold);
    motif(context, peacock(), 364, 655, 400);
    field(context, 664, 434, 720, 442, sky);
    context.fillStyle = white;
    mountains(context, 664, 434, 720, 442);
    field(context, 1404, 434, 560, 442, green);
    motif(context, lotus(), 1684, 655, 400);
  });

/** The back doors, painted as one picture and split down the middle. */
export const doorPanel = () =>
  panel(1024, 1088, (context) => {
    border(context, 0, 0, 1024, 1088, 60, green, white);
    field(context, 64, 64, 442, 960, marigold);
    field(context, 518, 64, 442, 960, marigold);
    for (const x of [285, 739]) {
      motif(context, eye(), x, 210, 330);
      motif(context, lotus(), x, 880, 270);
    }
    context.fillStyle = red;
    context.fillRect(77, 345, 416, 400);
    context.fillRect(531, 345, 416, 400);
    lettering(context, "Horn", 280, 470, 200, 315, white, blue);
    lettering(context, "OK", 280, 640, 180, 300, marigold, blue);
    lettering(context, "Please", 735, 545, 200, 315, white, blue);
  });

/** The arched board above the cab. */
export const crownPanel = () =>
  panel(1024, 512, (context) => {
    context.fillStyle = red;
    context.fillRect(0, 0, 1024, 512);
    motif(context, rosette(marigold, green, white), 512, 130, 240);
    motif(context, peacock(), 200, 240, 260);
    motif(context, peacock(), 824, 240, 260, true);
    context.fillStyle = black;
    context.fillRect(0, 338, 1024, 174);
    context.fillStyle = marigold;
    context.fillRect(0, 348, 1024, 154);
    lettering(context, "Mukesh Kumar", 512, 426, 150, 900, white, red);
  });

export const cabDoor = () =>
  panel(512, 512, (context) => {
    border(context, 0, 0, 512, 512, 44, marigold, red);
    field(context, 44, 44, 424, 424, green);
    motif(context, rosette(pink, marigold, white), 256, 256, 360);
  });

export const grille = () =>
  panel(1024, 420, (context) => {
    border(context, 0, 0, 1024, 420, 44, green, marigold);
    context.fillStyle = black;
    context.fillRect(230, 60, 564, 300);
    for (let i = 0; i < 9; i++) {
      context.fillStyle = i % 2 ? marigold : white;
      context.fillRect(244, 76 + i * 31, 536, 17);
    }
    motif(context, rosette(red, marigold, white), 512, 210, 220);
    motif(context, eye(), 128, 210, 170);
    motif(context, eye(), 896, 210, 170);
  });

/** Warning stripes, in the usual black and yellow. */
export const stripes = () =>
  panel(1024, 128, (context) => {
    context.fillStyle = marigold;
    context.fillRect(0, 0, 1024, 128);
    context.fillStyle = black;
    for (let x = -128; x < 1024; x += 128) {
      context.beginPath();
      context.moveTo(x, 128);
      context.lineTo(x + 64, 128);
      context.lineTo(x + 192, 0);
      context.lineTo(x + 128, 0);
      context.fill();
    }
  });

export const hub = () =>
  panel(256, 256, (context) => {
    context.fillStyle = black;
    context.fillRect(0, 0, 256, 256);
    context.fillStyle = marigold;
    context.beginPath();
    context.arc(128, 128, 84, 0, Math.PI * 2);
    context.fill();
    motif(context, rosette(red, green, white), 128, 128, 150);
  });

const crateColours = [red, blue, green, pink, marigold, sky];

/** A packing crate with the name of a project on it. */
export const crate = (title: string, index: number) =>
  panel(512, 400, (context) => {
    const colour = crateColours[index % crateColours.length];
    const isLight = colour === marigold || colour === sky;
    border(context, 0, 0, 512, 400, 40, isLight ? red : marigold, white);
    field(context, 38, 38, 436, 324, colour);
    const lines = title.split(" ").reduce<string[]>((all, word) => {
      const last = all[all.length - 1];
      if (last && `${last} ${word}`.length <= 9) all[all.length - 1] = `${last} ${word}`;
      else all.push(word);
      return all;
    }, []);
    const size = Math.min(110, 270 / lines.length);
    lines.forEach((line, row) => lettering(context, line, 256, 200 + (row - (lines.length - 1) / 2) * size * 0.98, size, 370, white, black));
  });
