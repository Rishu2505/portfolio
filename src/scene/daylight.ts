import * as THREE from "three";
import { lerp } from "./math";

/** One moment of the day. The page is a single day, from first light to the next. */
type Moment = {
  zenith: string;
  middle: string;
  horizon: string;
  /** Light scattered around the sun. */
  glow: string;
  /** Degrees above the horizon. */
  sun: number;
  sunColour: string;
  sunPower: number;
  /** 0 by day, 1 when the stars are out and the sun has become the moon. */
  night: number;
  clouds: number;
};

const moments = {
  firstLight: { zenith: "#27507a", middle: "#8fa9b8", horizon: "#ffc79a", glow: "#ff9650", sun: 2.6, sunColour: "#ffd9a8", sunPower: 9, night: 0, clouds: 0.8 },
  sunrise: { zenith: "#2f6a9c", middle: "#a3bfcb", horizon: "#ffd9ae", glow: "#ffae62", sun: 7, sunColour: "#ffe2b8", sunPower: 12, night: 0, clouds: 0.7 },
  morning: { zenith: "#2c74ae", middle: "#98c3d9", horizon: "#f3e6d2", glow: "#ffdca6", sun: 16, sunColour: "#fff0d8", sunPower: 14, night: 0, clouds: 0.7 },
  midday: { zenith: "#1f6bb0", middle: "#7db7dc", horizon: "#dcebf0", glow: "#fff4dc", sun: 36, sunColour: "#fff8ec", sunPower: 14, night: 0, clouds: 0.9 },
  afternoon: { zenith: "#2a6ba4", middle: "#98bccb", horizon: "#f2e3c6", glow: "#ffe0a0", sun: 20, sunColour: "#fff0cc", sunPower: 13, night: 0, clouds: 0.8 },
  golden: { zenith: "#35688f", middle: "#c0b8a0", horizon: "#ffd08a", glow: "#ffb050", sun: 10, sunColour: "#ffdf9e", sunPower: 12, night: 0, clouds: 0.9 },
  sunset: { zenith: "#2b517e", middle: "#bd9a90", horizon: "#ffbe84", glow: "#ff9848", sun: 6, sunColour: "#ffc27a", sunPower: 11, night: 0, clouds: 1 },
  ember: { zenith: "#1c3560", middle: "#7f7391", horizon: "#ffab80", glow: "#ff7a42", sun: 3, sunColour: "#ff9a55", sunPower: 9, night: 0, clouds: 1 },
  afterglow: { zenith: "#13284a", middle: "#4b5a7c", horizon: "#e79c82", glow: "#d9684a", sun: -3, sunColour: "#ff8a50", sunPower: 2, night: 0.15, clouds: 0.8 },
  dusk: { zenith: "#08162c", middle: "#163454", horizon: "#4f7d92", glow: "#5a8296", sun: -9, sunColour: "#9ec4d6", sunPower: 0, night: 0.6, clouds: 0.4 },
  night: { zenith: "#030914", middle: "#0a1d34", horizon: "#1f4258", glow: "#5f8ba3", sun: 20.5, sunColour: "#dcebf5", sunPower: 3, night: 1, clouds: 0.35 },
  deepNight: { zenith: "#030814", middle: "#0a1c33", horizon: "#1c3d55", glow: "#5f8ba3", sun: 23, sunColour: "#dcebf5", sunPower: 3, night: 1, clouds: 0.3 },
} as const satisfies Record<string, Moment>;

export type MomentName = keyof typeof moments;

export type Daylight = ReturnType<typeof createDaylight>;

/** The light of the scene right now, as uniforms any shader can share. */
export function createDaylight() {
  const uniforms = {
    uZenith: { value: new THREE.Color() },
    uMiddle: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uSunColour: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3() },
    uNight: { value: 0 },
    uClouds: { value: 0 },
  };
  const other = new THREE.Color();
  const blend = (target: THREE.Color, a: string, b: string, t: number) => target.set(a).lerp(other.set(b), t);

  return {
    uniforms,
    /** Blends two moments. `bearing` is where the sun stands, in degrees right of straight ahead. */
    set(from: MomentName, to: MomentName, t: number, bearing: number) {
      const a: Moment = moments[from];
      const b: Moment = moments[to];
      blend(uniforms.uZenith.value, a.zenith, b.zenith, t);
      blend(uniforms.uMiddle.value, a.middle, b.middle, t);
      blend(uniforms.uHorizon.value, a.horizon, b.horizon, t);
      blend(uniforms.uGlow.value, a.glow, b.glow, t);
      blend(uniforms.uSunColour.value, a.sunColour, b.sunColour, t).multiplyScalar(lerp(a.sunPower, b.sunPower, t));
      uniforms.uNight.value = lerp(a.night, b.night, t);
      uniforms.uClouds.value = lerp(a.clouds, b.clouds, t);
      const elevation = THREE.MathUtils.degToRad(lerp(a.sun, b.sun, t));
      const azimuth = THREE.MathUtils.degToRad(bearing);
      uniforms.uSun.value.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation));
    },
  };
}
