import Image from "next/image";
import { profile } from "@/content/profile";
import styles from "./hero.module.css";

export function Hero() {
  const [first, last] = profile.name.split(" ");
  return (
    <section id="hero" data-stop="hero" className={styles.hero}>
      <h1>
        <span>{first}</span> <span>{last}</span>
      </h1>
      <p className={styles.intro}>{profile.intro}</p>
      <div className={styles.actions}>
        <a href="#strng" className={styles.button}>
          See my work
        </a>
        <a href={`mailto:${profile.email}`} className={styles.button} data-quiet>
          Email me
        </a>
      </div>
      <Image src="/portrait.png" alt={`Portrait of ${profile.name}`} width={380} height={423} className={`still ${styles.portrait}`} />
    </section>
  );
}
