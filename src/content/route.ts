import type { Stop } from "./stops";
import { client, earlier, openSource, own, strng } from "./work";

export const groups = [
  { id: "strng-chapter", title: "Now at STRNG", stops: strng },
  { id: "client-chapter", title: "Shipped for clients", stops: [...client, openSource] },
  { id: "own-chapter", title: "Ventures and AI", stops: own },
  { id: "earlier-chapter", title: "Earlier work", stops: earlier },
] as const satisfies readonly { id: string; title: string; stops: readonly Stop[] }[];

type Place = Pick<Stop, "id" | "chapter" | "shape" | "clips">;

/** Every place the swarm visits, in page order. Matches the data-stop attributes. */
export const route: readonly Place[] = [
  { id: "hero", chapter: "intro", shape: "portrait" },
  ...groups.flatMap(({ stops }): readonly Stop[] => stops),
  { id: "career", chapter: "career", shape: "helix" },
  { id: "skills", chapter: "career", shape: "network" },
  { id: "contact", chapter: "contact", shape: "plane" },
];
