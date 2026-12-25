import Image from "next/image";
import { profile } from "@/content/profile";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section id="top" data-stop="top" data-tone="dark" className={styles.hero}>
      {/* In 3D the name stands in the water instead. */}
      <h1>{profile.name}</h1>
      <Image src="/portrait.png" alt={`Portrait of ${profile.name}`} width={380} height={423} className={`still ${styles.portrait}`} />
      <p>{profile.intro}</p>
      <a href="#strng">Start the day</a>
    </section>
  );
}
