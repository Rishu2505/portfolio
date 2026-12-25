import Image from "next/image";
import { StopSection } from "@/components/stop-section";
import { profile } from "@/content/profile";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <StopSection id="hero" as="h1" title={profile.name} summary={profile.intro}>
      <div className={styles.actions}>
        <a href="#strng" className={styles.button}>
          See my work
        </a>
        <a href={`mailto:${profile.email}`} className={styles.button} data-quiet>
          Email me
        </a>
      </div>
      <Image src="/portrait.png" alt={`Portrait of ${profile.name}`} width={380} height={423} className={`still ${styles.portrait}`} />
    </StopSection>
  );
}
