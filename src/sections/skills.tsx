import { education, skills } from "@/content/skills";
import styles from "./skills.module.css";

export function Skills() {
  return (
    <section data-stop="skills" className={styles.skills}>
      <div>
        <h2>What I work with</h2>
        <dl className={styles.list}>
          {skills.map(({ area, tools }) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h2>Education</h2>
        <dl className={styles.list}>
          {education.map(({ title, from, year }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>
                {from}, {year}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
