import { Stop } from "@/components/stop";
import { systems } from "@/content/systems";
import styles from "./systems.module.css";

export function Systems() {
  return (
    <div id="systems" role="region" aria-label="Systems">
      {systems.map((system, index) => (
        <Stop key={system.id} stop={`system-${system.id}`} side={index % 2 === 0 ? "left" : "right"}>
          <h2 className={styles.name}>{system.name}</h2>
          <p className={styles.role}>{system.role}</p>
          <p className={styles.summary}>{system.summary}</p>
          <p>{system.detail}</p>
          <p className={styles.stack}>Built with {system.stack.join(", ")}.</p>
        </Stop>
      ))}
    </div>
  );
}
