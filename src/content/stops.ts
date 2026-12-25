import { apps } from "./apps";
import { roles } from "./experience";
import { systems } from "./systems";

export type StopKind = "hero" | "about" | "app" | "open-source" | "system" | "role" | "skills" | "contact";

/**
 * The route through the site. Each stop is a DOM section (matched by its
 * data-stop attribute) and a place along the valley in the 3D scene.
 */
export const stops: readonly { id: string; kind: StopKind }[] = [
  { id: "hero", kind: "hero" },
  { id: "about", kind: "about" },
  ...apps.map((app) => ({ id: `app-${app.id}`, kind: "app" as const })),
  { id: "open-source", kind: "open-source" },
  ...systems.map((system) => ({ id: `system-${system.id}`, kind: "system" as const })),
  ...roles.map((role) => ({ id: `role-${role.id}`, kind: "role" as const })),
  { id: "skills", kind: "skills" },
  { id: "contact", kind: "contact" },
];
