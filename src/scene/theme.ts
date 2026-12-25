import * as THREE from "three";
import type { Chapter } from "@/content/stops";
import { route } from "@/content/route";

/** One colour field per chapter, with the text and particle colours that sit on it. */
const themes: Record<Chapter, { ground: string; ink: string; spark: string }> = {
  intro: { ground: "#1628e0", ink: "#ffffff", spark: "#8fe3ff" },
  strng: { ground: "#c8301a", ink: "#ffffff", spark: "#ffc9a3" },
  client: { ground: "#00594f", ink: "#ffffff", spark: "#8dffd0" },
  own: { ground: "#4b1290", ink: "#ffffff", spark: "#ffb3e6" },
  earlier: { ground: "#0b2a4f", ink: "#ffffff", spark: "#ffd36b" },
  career: { ground: "#1628e0", ink: "#ffffff", spark: "#8fe3ff" },
  contact: { ground: "#d9e4ff", ink: "#0a1470", spark: "#1628e0" },
};

const palette = route.map(({ chapter }) => {
  const { ground, ink, spark } = themes[chapter];
  return { ground: new THREE.Color(ground), ink: new THREE.Color(ink), spark: new THREE.Color(spark) };
});

export type Theme = (typeof palette)[number];

export const createTheme = (): Theme => ({ ground: new THREE.Color(), ink: new THREE.Color(), spark: new THREE.Color() });

export function sampleTheme(position: number, out: Theme) {
  const index = Math.min(Math.floor(position), palette.length - 1);
  const from = palette[index];
  const to = palette[Math.min(index + 1, palette.length - 1)];
  const t = position - index;
  out.ground.lerpColors(from.ground, to.ground, t);
  out.ink.lerpColors(from.ink, to.ink, t);
  out.spark.lerpColors(from.spark, to.spark, t);
}
