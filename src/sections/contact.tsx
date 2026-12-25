import { Motif } from "@/art/motif";
import { eye, lotus, paint, peacock } from "@/art/motifs";
import { HornButton } from "@/components/horn";
import { profile } from "@/content/profile";
import styles from "./contact.module.css";

/** The back of the truck, as it pulls away. */
export function Contact() {
  return (
    <footer id="contact" className={styles.section}>
      <div className={styles.tailgate}>
        <Motif layers={peacock()} className={styles.left} />
        <Motif layers={peacock()} className={styles.right} />
        <Motif layers={eye()} className={styles.eye} />
        <Motif layers={eye()} className={styles.eye} />
        <div className={styles.words}>
          <h2 className="lettering">Let’s talk</h2>
          <p className="lead">Tell me what you’re building and where you’re stuck.</p>
          <a href={`mailto:${profile.email}`} className={styles.plate}>
            {profile.email}
          </a>
          <ul className={styles.stickers}>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="button">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer" className="button">
                GitHub
              </a>
            </li>
            <li>
              <HornButton className="button">Horn OK please</HornButton>
            </li>
          </ul>
          <p>Based in {profile.location}.</p>
        </div>
      </div>
      <div className={styles.bumper}>
        <Motif layers={lotus(paint.pink, paint.white)} />
        <p>
          <span lang="hi">फिर मिलेंगे</span> See you again
        </p>
        <Motif layers={lotus(paint.pink, paint.white)} />
      </div>
    </footer>
  );
}
