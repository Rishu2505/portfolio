import type { MomentName } from "./daylight";

type Point = readonly [x: number, y: number, z: number];

/** Where each sculpture stands. The journey runs away from the viewer, along -z. */
export const places = {
  name: [0, 0, 15],
  rings: [0, 5, 0],
  easyed: [12, 0, -58],
  spontaneous: [-12, 0, -98],
  "force-for-good": [12, 0, -138],
  agrim: [-12, 0, -178],
  "open-source": [12, 0, -218],
  tapkro: [-13, 0, -262],
  "tryon-ugc": [12, 0, -304],
  "pca-dictation": [-14, 0, -346],
  genio: [12, 0, -388],
  "video-engine": [0, 0, -424],
  earlier: [0, 0, -492],
  halo: [0, 5.2, -640],
} as const satisfies Record<string, Point>;

type Shot = {
  camera: Point;
  target: Point;
  moment: MomentName;
  /** Where the sun stands, in degrees right of straight ahead. */
  sun: number;
  /** 1 lines up the rings, 0 lets them turn. */
  order?: number;
};

/** Stops beside the route: the camera turns towards the sculpture as it goes by. */
const beside = (id: keyof typeof places, moment: MomentName, sun: number, height = 4, back = 25): Shot => {
  const [x, , z] = places[id];
  return { camera: [-Math.sign(x) * 1.5, 1.9, z + back], target: [x, height, z], moment, sun };
};

export const shots: Record<string, Shot> = {
  top: { camera: [0, 1.7, 38], target: [0, 5.6, 0], moment: "firstLight", sun: 0, order: 1 },
  strng: { camera: [-7, 1.5, 21], target: [0, 4.9, 0], moment: "sunrise", sun: 8, order: 0 },
  "strng-data": { camera: [9, 1, 17], target: [0, 5.2, 0], moment: "sunrise", sun: -16, order: 0.35 },
  "strng-platform": { camera: [0, 4.4, 19], target: [0, 5, 0], moment: "morning", sun: 6, order: 1 },
  easyed: beside("easyed", "midday", 62),
  spontaneous: beside("spontaneous", "midday", -58),
  "force-for-good": beside("force-for-good", "midday", 60),
  agrim: beside("agrim", "afternoon", -46),
  "open-source": beside("open-source", "afternoon", 42, 4.2),
  tapkro: beside("tapkro", "golden", -44, 4, 23),
  "tryon-ugc": beside("tryon-ugc", "sunset", 27, 4.6, 21),
  "pca-dictation": beside("pca-dictation", "ember", -40, 3.4, 23),
  genio: beside("genio", "ember", 25, 3.6, 21),
  "video-engine": { camera: [0, 3.4, -409], target: [0, 3.9, -440], moment: "afterglow", sun: 0 },
  earlier: { camera: [0, 2.1, -484], target: [0, 5.4, -520], moment: "dusk", sun: 0 },
  career: { camera: [0, 2.6, -566], target: [0, 7.4, -600], moment: "night", sun: 19 },
  skills: { camera: [0, 2.8, -588], target: [0, 9, -622], moment: "deepNight", sun: 19 },
  contact: { camera: [0, 1.7, -608], target: [0, 5.2, -640], moment: "firstLight", sun: 0 },
};
