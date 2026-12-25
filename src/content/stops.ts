export type Clip = {
  /** File name in /public/media, shared by the .mp4 and its .jpg poster. */
  file: string;
  /** Width divided by height. */
  aspect: number;
};

export type Chapter = "intro" | "strng" | "client" | "own" | "earlier" | "career" | "contact";

/** One screen of the site. How the phone is posed for it is set in scene/poses. */
export type Stop = {
  id: string;
  chapter: Chapter;
  title: string;
  /** Who it was for and when. */
  context?: string;
  summary?: string;
  points?: readonly string[];
  result?: string;
  links?: readonly { label: string; href: string }[];
  clips?: readonly Clip[];
};
