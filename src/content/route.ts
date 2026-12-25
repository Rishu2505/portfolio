import type { Project } from "./project";
import { client, earlier, openSource, own, strng } from "./work";

export type Stop = Project & {
  /** Dark words on a bright sky, or light words on a dark one. */
  tone: "dark" | "light";
  /** Puts the words on the right. */
  flipped?: boolean;
};

const stop = (project: Project, tone: Stop["tone"], flipped = false): Stop => ({ ...project, tone, flipped });

/** The projects that get a place of their own on the water, in order. */
export const stops: readonly Stop[] = [
  ...strng.map((project) => stop(project, "dark")),
  ...client.map((project, index) => stop(project, "dark", index % 2 === 1)),
  stop(openSource, "dark"),
  stop(own[0], "dark", true),
  stop(own[1], "light"),
  stop(own[2], "light", true),
  stop(own[3], "light"),
  stop(own[4], "light"),
];

/** Every place the camera visits. Matches the data-stop attributes on the page. */
export const route: readonly { id: string; tone: Stop["tone"]; flipped?: boolean }[] = [
  { id: "top", tone: "dark" },
  ...stops,
  { id: "earlier", tone: "light" },
  { id: "career", tone: "light" },
  { id: "skills", tone: "light" },
  { id: "contact", tone: "dark" },
];

export const clipsOf = (id: string) => stops.find((entry) => entry.id === id)?.clips ?? [];

/** Everything, as listed in the index. */
export const groups: readonly { title: string; items: readonly { id: string; title: string }[] }[] = [
  { title: "Now at STRNG", items: strng },
  { title: "Shipped for clients", items: [...client, openSource] },
  { title: "Ventures and AI", items: own },
  { title: "Earlier work", items: earlier },
  {
    title: "About me",
    items: [
      { id: "career", title: "Ten years, five teams" },
      { id: "skills", title: "What I work with" },
      { id: "contact", title: "Contact" },
    ],
  },
];
