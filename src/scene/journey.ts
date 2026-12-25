import { route } from "@/content/route";
import { smoothstep } from "./math";

/**
 * Turns the scroll position into a place on the route: 0 is the first stop, 1
 * the second, and so on. The swarm holds each shape while its section is
 * near the centre of the screen.
 */
export function createJourney() {
  let centres: number[] = [];

  const measure = () => {
    centres = route.map(({ id }) => {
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
      if (next === -1) return route.length - 1;
      const start = centres[next - 1];
      return next - 1 + smoothstep(0.16, 0.84, (centre - start) / (centres[next] - start));
    },
    dispose: () => observer.disconnect(),
  };
}
