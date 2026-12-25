import * as THREE from "three";

const SIZE = 256;

/** A small repeatable random source, so every visit gets the same mountains. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function tile(channels: 1 | 2, sample: (x: number, y: number, out: number[]) => void) {
  const data = new Uint16Array(SIZE * SIZE * channels);
  const out = [0, 0];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      sample(x / SIZE, y / SIZE, out);
      for (let channel = 0; channel < channels; channel++) data[(y * SIZE + x) * channels + channel] = THREE.DataUtils.toHalfFloat(out[channel]);
    }
  }
  const texture = new THREE.DataTexture(data, SIZE, SIZE, channels === 1 ? THREE.RedFormat : THREE.RGFormat, THREE.HalfFloatType);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** The slope of a choppy surface, from many small waves that wrap at the edges. */
export function createWaveTexture() {
  const random = createRandom(11);
  const waves = Array.from({ length: 34 }, () => {
    const reach = 2 + random() * 13;
    const angle = random() * Math.PI * 2;
    const x = Math.round(Math.cos(angle) * reach);
    const y = Math.round(Math.sin(angle) * reach);
    return { x, y, phase: random() * Math.PI * 2, size: 1 / (1 + Math.hypot(x, y)) };
  });
  return tile(2, (u, v, out) => {
    out[0] = out[1] = 0;
    for (const { x, y, phase, size } of waves) {
      const slope = Math.cos((x * u + y * v) * Math.PI * 2 + phase) * size;
      out[0] += slope * x * 0.18;
      out[1] += slope * y * 0.18;
    }
  });
}

/** Soft wrapping cloud noise between 0 and 1. */
export function createCloudTexture() {
  const random = createRandom(5);
  const layers = [4, 8, 16, 32, 64].map((cells) => ({ cells, values: Float32Array.from({ length: cells * cells }, random) }));
  const ease = (t: number) => t * t * (3 - 2 * t);
  return tile(1, (u, v, out) => {
    let sum = 0;
    let weight = 0.5;
    for (const { cells, values } of layers) {
      const [x, y] = [u * cells, v * cells];
      const [x0, y0] = [Math.floor(x), Math.floor(y)];
      const [fx, fy] = [ease(x - x0), ease(y - y0)];
      const at = (i: number, j: number) => values[((y0 + j) % cells) * cells + ((x0 + i) % cells)];
      sum += weight * ((at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy);
      weight /= 2;
    }
    out[0] = sum;
  });
}
