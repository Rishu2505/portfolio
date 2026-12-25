import { stops } from "@/content/stops";
import { clamp, lerp, smoothstep } from "./math";

/**
 * Turns the scroll position into a place on the route: 0 is the first stop, 1
 * the second, and so on. The camera lingers at each stop while its section is
 * centred on screen.
 */
export function createJourney() {
  let centres: number[] = [];

  const measure = () => {
    centres = stops.map(({ id }) => {
      const element = document.querySelector<HTMLElement>(`[data-stop="${id}"]`);
      if (!element) throw new Error(`No section for stop "${id}"`);
      const box = element.getBoundingClientRect();
      return box.top + window.scrollY + box.height / 2;
    });
  };
  measure();

  const observer = new ResizeObserver(measure);
  observer.observe(document.body);

  return {
    position() {
      const centre = window.scrollY + window.innerHeight / 2;
      const next = centres.findIndex((value) => value > centre);
      if (next === 0) return 0;
      if (next === -1) return stops.length - 1;
      const start = centres[next - 1];
      const t = clamp((centre - start) / (centres[next] - start));
      return next - 1 + lerp(t, smoothstep(0, 1, t), 0.85);
    },
    dispose: () => observer.disconnect(),
  };
}
