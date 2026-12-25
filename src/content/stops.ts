/** Every form the particle swarm can take. Each one is built in scene/shapes. */
export type ShapeName =
  | "portrait"
  | "dumbbell"
  | "rings"
  | "layers"
  | "display"
  | "phones"
  | "pin"
  | "shirt"
  | "towers"
  | "cap"
  | "play"
  | "drop"
  | "bag"
  | "pulse"
  | "camera"
  | "coin"
  | "golf"
  | "helix"
  | "network"
  | "plane";

export type Clip = {
  /** File name in /public/media, shared by the .mp4 and its .jpg poster. */
  file: string;
  /** Width divided by height. */
  aspect: number;
};

export type Chapter = "intro" | "strng" | "client" | "own" | "earlier" | "career" | "contact";

/**
 * One screen of the site: what it says, what the swarm becomes, and which
 * colour field it sits on (from its chapter).
 */
export type Stop = {
  id: string;
  chapter: Chapter;
  shape: ShapeName;
  title: string;
  /** Who it was for and when. */
  context?: string;
  summary?: string;
  points?: readonly string[];
  result?: string;
  links?: readonly { label: string; href: string }[];
  clips?: readonly Clip[];
};
