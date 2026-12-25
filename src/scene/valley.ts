import { SimplexNoise } from "three/examples/jsm/math/SimplexNoise.js";
import { stops } from "@/content/stops";
import { clamp, smoothstep } from "./math";

/** Distance travelled between two stops. */
export const STEP = 30;
export const ROUTE_LENGTH = (stops.length - 1) * STEP;

/** Seeded so the mountains are the same on every visit. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const noise = new SimplexNoise({ random: seededRandom(25) });

/** Sideways position of the valley floor at a given depth. */
export const routeX = (z: number) => Math.sin(z * 0.021) * 9 + Math.sin(z * 0.047 + 1) * 3;

/** Height of the valley floor, which climbs steadily towards the last stop. */
export const routeY = (z: number) => 30 * Math.pow(clamp(-z / ROUTE_LENGTH), 1.4);

function ridges(x: number, z: number) {
  let sum = 0;
  let amplitude = 0.55;
  let frequency = 0.016;
  let previous = 1;
  for (let octave = 0; octave < 5; octave++) {
    const ridge = 1 - Math.abs(noise.noise(x * frequency, z * frequency));
    const sharp = ridge * ridge * previous;
    sum += sharp * amplitude;
    previous = sharp;
    amplitude *= 0.44;
    frequency *= 2.1;
  }
  return sum;
}

export function groundHeight(x: number, z: number) {
  const distance = Math.abs(x - routeX(z));
  const wall = smoothstep(4, 46, distance);
  // Lower slopes at the start leave room for the name in the hero.
  const opening = 0.42 + 0.58 * smoothstep(20, 130, -z);
  const bumps = noise.noise(x * 0.11, z * 0.11) * 0.35;
  return routeY(z) + wall * opening * (5 + ridges(x, z) * 46) + bumps * (0.25 + wall * 2.5);
}
