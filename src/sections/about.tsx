import Image from "next/image";
import portrait from "@/../public/portrait.jpg";
import { profile } from "@/content/profile";
import styles from "./about.module.css";

export function About() {
  return (
    <section data-stop="about" className={styles.about}>
      <Image
        src={portrait}
        alt="Mukesh Kumar in a navy jacket and maroon turtleneck"
        placeholder="blur"
        sizes="(max-width: 48rem) 60vw, 26rem"
        className={styles.portrait}
      />
      <div className={styles.text}>
        <h2 className={styles.lead}>{profile.about[0]}</h2>
        <p>{profile.about[1]}</p>
        <ul className={styles.recognition}>
          {profile.recognition.map(({ title, detail }) => (
            <li key={title}>
              <strong>{title}</strong>
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
