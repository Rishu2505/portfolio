import type { ReactNode } from "react";
import styles from "./stop.module.css";

type StopProps = {
  /** Matches an id in content/stops.ts. */
  stop: string;
  side?: "left" | "right";
  children: ReactNode;
};

/**
 * One place along the route. The content stays pinned while the camera lingers,
 * leaving the other side of the screen to the 3D scene.
 */
export function Stop({ stop, side = "left", children }: StopProps) {
  return (
    <section data-stop={stop} className={styles.stop}>
      <div className={styles.pin}>
        <div className={styles.content} data-side={side}>
          {children}
        </div>
      </div>
    </section>
  );
}
