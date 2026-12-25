import { Stop } from "@/components/stop";
import { roles } from "@/content/experience";
import styles from "./experience.module.css";

export function Experience() {
  return (
    <div id="experience" role="region" aria-label="Experience">
      {roles.map((role, index) => (
        <Stop key={role.id} stop={`role-${role.id}`} side={index % 2 === 0 ? "left" : "right"}>
          <h2 className={styles.company}>{role.company}</h2>
          <p className={styles.title}>{role.title}</p>
          <p className={styles.period}>
            {role.period}
            <br />
            {role.place}
          </p>
          <ul className={styles.points}>
            {role.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </Stop>
      ))}
    </div>
  );
}
