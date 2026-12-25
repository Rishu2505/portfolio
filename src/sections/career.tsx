import { roles } from "@/content/career";
import { education, skills } from "@/content/skills";
import styles from "./career.module.css";

export function Career() {
  return (
    <>
      <section id="career" data-stop="career" className={styles.section}>
        <h2>Ten years, five teams</h2>
        <ol className={styles.roles}>
          {roles.map(({ company, title, period, note }) => (
            <li key={company}>
              <h3>{company}</h3>
              <div>
                <p className={styles.title}>{title}</p>
                <p>{note}</p>
              </div>
              <p className={styles.period}>{period}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="skills" data-stop="skills" className={styles.section}>
        <h2>What I work with</h2>
        <dl className={styles.skills}>
          {skills.map(({ area, tools }) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
          <div className={styles.education}>
            <dt>Education</dt>
            {education.map(({ title, from, year }) => (
              <dd key={title}>
                {title}, {from}, {year}
              </dd>
            ))}
          </div>
        </dl>
      </section>
    </>
  );
}
