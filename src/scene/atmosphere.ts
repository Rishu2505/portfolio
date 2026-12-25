import * as THREE from "three";
import { stops, type StopKind } from "@/content/stops";
import { lerp } from "./math";

type Light = {
  zenith: string;
  middle: string;
  horizon: string;
  sun: string;
  sunPower: number;
  ambient: string;
  stars: number;
  contour: number;
};

/** Dusk to night to sunrise, one entry per kind of stop. */
const lights: Record<StopKind, Light> = {
  hero: { zenith: "#16385a", middle: "#7a6478", horizon: "#f0a077", sun: "#ff9a66", sunPower: 1.55, ambient: "#3f6684", stars: 0.1, contour: 0 },
  about: { zenith: "#12304e", middle: "#4f5f78", horizon: "#8d6470", sun: "#e58a6c", sunPower: 0.75, ambient: "#38607d", stars: 0.3, contour: 0.05 },
  app: { zenith: "#0a2239", middle: "#1f4560", horizon: "#4d7288", sun: "#86b4d0", sunPower: 0.5, ambient: "#2c5875", stars: 0.7, contour: 0.12 },
  "open-source": { zenith: "#081d33", middle: "#173b57", horizon: "#3a6079", sun: "#86b4d0", sunPower: 0.45, ambient: "#28506d", stars: 0.85, contour: 0.18 },
  system: { zenith: "#061829", middle: "#0d2c46", horizon: "#235069", sun: "#7fb0d0", sunPower: 0.4, ambient: "#234a66", stars: 1, contour: 0.3 },
  role: { zenith: "#0f2d49", middle: "#33506c", horizon: "#8a5262", sun: "#d77f78", sunPower: 0.8, ambient: "#33597a", stars: 0.5, contour: 0.08 },
  skills: { zenith: "#17395a", middle: "#4a5a78", horizon: "#965a66", sun: "#e08468", sunPower: 0.5, ambient: "#345a78", stars: 0.15, contour: 0 },
  contact: { zenith: "#8fc0d8", middle: "#f3d9c0", horizon: "#ffc386", sun: "#ffb06a", sunPower: 1.5, ambient: "#8fb4d4", stars: 0, contour: 0 },
};

const palette = stops.map(({ kind }) => {
  const light = lights[kind];
  return {
    zenith: new THREE.Color(light.zenith),
    middle: new THREE.Color(light.middle),
    horizon: new THREE.Color(light.horizon),
    sun: new THREE.Color(light.sun).multiplyScalar(light.sunPower),
    ambient: new THREE.Color(light.ambient),
    stars: light.stars,
    contour: light.contour,
  };
});

export type Atmosphere = (typeof palette)[number];

export const createAtmosphere = (): Atmosphere => ({
  zenith: new THREE.Color(),
  middle: new THREE.Color(),
  horizon: new THREE.Color(),
  sun: new THREE.Color(),
  ambient: new THREE.Color(),
  stars: 0,
  contour: 0,
});

/** Writes the light at a point along the route into `out`. */
export function sampleAtmosphere(position: number, out: Atmosphere) {
  const index = Math.min(Math.floor(position), stops.length - 1);
  const from = palette[index];
  const to = palette[Math.min(index + 1, stops.length - 1)];
  const t = position - index;
  out.zenith.lerpColors(from.zenith, to.zenith, t);
  out.middle.lerpColors(from.middle, to.middle, t);
  out.horizon.lerpColors(from.horizon, to.horizon, t);
  out.sun.lerpColors(from.sun, to.sun, t);
  out.ambient.lerpColors(from.ambient, to.ambient, t);
  out.stars = lerp(from.stars, to.stars, t);
  out.contour = lerp(from.contour, to.contour, t);
}
