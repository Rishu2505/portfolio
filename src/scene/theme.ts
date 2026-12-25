import * as THREE from "three";
import type { Chapter } from "@/content/stops";
import { route } from "@/content/route";

/** Backdrop and text colour for each chapter, and the title card on the phone's screen. */
export const themes: Record<Chapter, { ground: string; ink: string; card: [ground: string, ink: string] }> = {
  intro: { ground: "#dbe3e6", ink: "#10191d", card: ["#ffc52e", "#10191d"] },
  strng: { ground: "#dbe3e6", ink: "#10191d", card: ["#ff5a1c", "#10191d"] },
  client: { ground: "#a9d3e8", ink: "#0a1d28", card: ["#0a1d28", "#ffffff"] },
  own: { ground: "#ffc52e", ink: "#1d1600", card: ["#1d1600", "#ffffff"] },
  earlier: { ground: "#06372b", ink: "#f0fff8", card: ["#ff5a1c", "#10191d"] },
  career: { ground: "#dbe3e6", ink: "#10191d", card: ["#10191d", "#ffffff"] },
  contact: { ground: "#ffc52e", ink: "#1d1600", card: ["#1d1600", "#ffffff"] },
};

const palette = route.map(({ chapter }) => ({
  ground: new THREE.Color(themes[chapter].ground),
  ink: new THREE.Color(themes[chapter].ink),
}));

const ground = new THREE.Color();
const ink = new THREE.Color();

/** Blends the page's own colours to match the place on the route. */
export function applyTheme(position: number, root: HTMLElement) {
  const index = Math.min(Math.floor(position), palette.length - 1);
  const next = Math.min(index + 1, palette.length - 1);
  root.style.setProperty("--ground", ground.lerpColors(palette[index].ground, palette[next].ground, position - index).getStyle());
  // Text switches late or early rather than passing through a grey that nobody can read.
  root.style.setProperty("--ink", ink.copy(palette[Math.round(position)].ink).getStyle());
}
