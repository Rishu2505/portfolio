import { Motif } from "@/art/motif";
import { lotus, paint } from "@/art/motifs";
import { skills } from "@/content/skills";
import styles from "./menu.module.css";

/** Skills, as the menu board of a roadside dhaba. */
export function Menu() {
  return (
    <section id="skills" className={styles.section}>
      <div className={styles.lights} aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <header>
        <Motif layers={lotus(paint.marigold, paint.white)} />
        <h2 className="lettering">Today’s menu</h2>
        <Motif layers={lotus(paint.marigold, paint.white)} />
      </header>
      <p className="lead">What I cook with, freshly shipped every day.</p>
      <dl>
        {skills.map(({ area, tools }) => (
          <div key={area}>
            <dt>{area}</dt>
            <dd>{tools}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
