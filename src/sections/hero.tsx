import { profile } from "@/content/profile";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section id="top" data-stop="hero" className={styles.hero}>
      <h1 className={styles.name}>
        <span>Mukesh</span> <span>Kumar</span>
      </h1>
      <div className={styles.intro}>
        <p>
          {profile.role}. Ten years of taking products from system design to the App Store.
        </p>
        <div className={styles.actions}>
          <a href="#apps" className="button">
            See the apps
          </a>
          <a href={`mailto:${profile.email}`} className="button" data-quiet>
            Email me
          </a>
        </div>
      </div>
    </section>
  );
}
