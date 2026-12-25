import { poses } from "@/scene/poses";
import styles from "./labels.module.css";

/** Names drawn to parts of the phone. The scene moves each one to follow its part. */
export function Labels() {
  return (
    <div className={styles.labels} aria-hidden="true">
      {Object.entries(poses).flatMap(([id, { labels = [] }]) =>
        labels.map(({ text }, index) => (
          <div key={`${id}-${text}`} data-label={`${id}:${index}`} className={styles.label}>
            <span>{text}</span>
          </div>
        )),
      )}
    </div>
  );
}
