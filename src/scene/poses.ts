import type { PartName } from "./phone";

export type Pose = {
  /** Rotation in radians. */
  turn: [number, number, number];
  zoom: number;
  /** Gap between layers when the phone is opened out. */
  spread: number;
  /** Layers taken off the front and the back. */
  front: number;
  rear: number;
  /** Part to frame. Without one, the whole phone is centred. */
  focus?: PartName;
  /** How far the extra phones have fanned out, in a row or a ring. */
  row: number;
  ring: number;
  /** Labels drawn to parts of the phone. */
  labels?: readonly { part: PartName; text: string }[];
};

const pose = (changes: Partial<Pose>): Pose => ({ turn: [0, -0.35, 0], zoom: 1.5, spread: 0, front: 0, rear: 0, row: 0, ring: 0, ...changes });

/** Held sideways, with the footage playing across the whole screen. */
const sideways = (x: number, y: number) => pose({ turn: [x, y, Math.PI / 2], zoom: 1.48 });
/** Opened up to a chip on the logic board. */
const chip = (focus: PartName, text: string, turn: Pose["turn"], zoom = 4) =>
  pose({ turn, zoom, front: 3, focus, labels: [{ part: focus, text }] });

/** How the phone is posed at every stop. */
export const poses: Record<string, Pose> = {
  hero: pose({ turn: [0.05, -0.28, 0.04], zoom: 1.62 }),

  strng: pose({ turn: [0.08, -0.55, 0.1], zoom: 1.6 }),
  "strng-data": pose({
    turn: [0.32, -0.92, 0.12],
    zoom: 1.22,
    spread: 0.42,
    labels: [
      { part: "touchscreen", text: "Apollo" },
      { part: "radio", text: "Realm" },
      { part: "battery", text: "MMKV" },
    ],
  }),
  "strng-platform": pose({ turn: [1.02, 0.12, -0.72], zoom: 1.12, spread: 0.52 }),

  easyed: sideways(-0.12, -0.3),
  spontaneous: sideways(0.14, 0.24),
  "force-for-good": sideways(-0.16, 0.22),
  agrim: sideways(0.1, -0.3),
  "open-source": pose({ turn: [0.02, -0.2, 0], zoom: 0.72, row: 1 }),

  tapkro: pose({ turn: [0.36, 0, 0.06], zoom: 0.68, ring: 1 }),
  "tryon-ugc": pose({ turn: [0.3, 0.42, 0], zoom: 3.4, focus: "selfie", labels: [{ part: "selfie", text: "Front camera" }] }),
  "pca-dictation": pose({ turn: [-0.95, 0.42, 0.12], zoom: 3.3, focus: "microphone", labels: [{ part: "microphone", text: "Microphone" }] }),
  genio: chip("processor", "Processor", [-0.5, 0.42, 0.1], 2.8),
  "video-engine": pose({ turn: [0.12, Math.PI + 0.5, 0.05], zoom: 2.7, focus: "camera", labels: [{ part: "camera", text: "Main camera" }] }),

  lukoil: chip("secure", "Secure chip", [-0.62, 0.35, 0.3]),
  dealsmart: pose({ turn: [0.12, -0.6, 0.06], zoom: 1.55, labels: [{ part: "touchscreen", text: "Touchscreen" }] }),
  "fleet-sweat": chip("motion", "Motion sensor", [-0.45, 0.35, 0.16]),
  meetn: chip("radio", "Radio", [-0.55, 0.3, 0.6], 3),
  liecoin: pose({ turn: [0.25, Math.PI - 0.5, 0.05], zoom: 1.75, rear: 1, focus: "coil", labels: [{ part: "coil", text: "NFC coil" }] }),
  "anova-golf": chip("graphics", "Graphics chip", [-0.6, 0.4, 0.1]),

  career: pose({ turn: [0.22, -1.12, 0.08], zoom: 1.25, spread: 0.3 }),
  skills: pose({ turn: [-0.3, -0.5, 0.12], zoom: 1.45, front: 3 }),
  contact: pose({ turn: [0.05, -0.32, 0.05], zoom: 1.55 }),
};
