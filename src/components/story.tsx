import type { ReactNode } from "react";
import type { Stop } from "@/content/route";
import styles from "./story.module.css";

type StoryProps = Pick<Stop, "id" | "tone" | "flipped"> & {
  children: ReactNode;
  /** Shown beside the words when the 3D scene can't run. */
  still?: ReactNode;
};

/** One place on the lake: words that hold still while the view arrives and leaves. */
export function Story({ id, tone, flipped, children, still }: StoryProps) {
  return (
    <section id={id} data-stop={id} data-tone={tone} data-flipped={flipped || undefined} className={styles.story}>
      <div className={styles.view}>
        <div className={styles.words}>{children}</div>
        {still && <div className={`still ${styles.still}`}>{still}</div>}
      </div>
    </section>
  );
}
