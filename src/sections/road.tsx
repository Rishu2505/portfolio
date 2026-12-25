import { Motif } from "@/art/motif";
import { truckFromAbove } from "@/art/motifs";
import { roles } from "@/content/career";
import styles from "./road.module.css";

/** Career as kilometre stones along the road, with a truck that keeps pace. */
export function Road() {
  return (
    <section id="career" className={styles.section}>
      <h2 className="lettering">The road so far</h2>
      <div className={styles.journey}>
        <div className={styles.road}>
          <Motif layers={truckFromAbove()} className={styles.truck} />
        </div>
        <ol>
          {roles.map(({ company, title, period, note }) => (
            <li key={company}>
              <div className={styles.stone} aria-hidden="true">
                <span>{company}</span>
                <b>{period.match(/\d{4}/)?.[0]}</b>
              </div>
              <div className={styles.sign}>
                <h3>{company}</h3>
                <p className="lead">{title}</p>
                <p>{period}</p>
                <p>{note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
