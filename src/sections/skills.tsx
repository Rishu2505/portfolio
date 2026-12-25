import { education, skills } from "@/content/skills";
import styles from "./list.module.css";

export function Skills() {
  return (
    <section id="skills" data-stop="skills" data-tone="light" className={styles.section}>
      <h2>What I work with</h2>
      <dl className={styles.skills}>
        {skills.map(({ area, tools }) => (
          <div key={area}>
            <dt>{area}</dt>
            <dd>{tools}</dd>
          </div>
        ))}
      </dl>
      <h3>Education</h3>
      <ul className={styles.education}>
        {education.map(({ title, from, year }) => (
          <li key={title}>
            <p className={styles.strong}>{title}</p>
            <p>
              {from}, {year}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
