import { roles } from "@/content/career";
import styles from "./list.module.css";

export function Career() {
  return (
    <section id="career" data-stop="career" data-tone="light" className={styles.section}>
      <h2>Ten years, five teams</h2>
      <ol className={styles.roles}>
        {roles.map(({ company, title, period, note }) => (
          <li key={company}>
            <h3>{company}</h3>
            <div>
              <p className={styles.strong}>{title}</p>
              <p>{note}</p>
            </div>
            <p>{period}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
