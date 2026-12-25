export type Clip = {
  /** File name in /public/media, shared by the .mp4 and its .jpg poster. */
  file: string;
  /** Width divided by height. */
  aspect: number;
};

export type Project = {
  id: string;
  title: string;
  /** Who it was for and when. */
  context: string;
  summary?: string;
  points?: readonly string[];
  result?: string;
  links?: readonly { label: string; href: string }[];
  clips?: readonly Clip[];
};
