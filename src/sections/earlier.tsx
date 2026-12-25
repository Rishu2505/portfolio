import { earlier } from "@/content/work";
import styles from "./list.module.css";

export function Earlier() {
  return (
    <section id="earlier" data-stop="earlier" data-tone="light" className={styles.section}>
      <h2>Earlier work</h2>
      <ul className={styles.projects}>
        {earlier.map(({ id, title, context, summary, result }) => (
          <li key={id} id={id}>
            <h3>{title}</h3>
            <p>{context}</p>
            <p>{summary}</p>
            {result && <p className={styles.strong}>{result}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
