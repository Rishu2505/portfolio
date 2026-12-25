import Image from "next/image";
import { profile } from "@/content/profile";
import styles from "./contact.module.css";

export function Contact() {
  return (
    <footer id="contact" data-stop="contact" data-tone="dark" className={styles.contact}>
      <div className={styles.words}>
        <h2>Let’s talk</h2>
        <p className={styles.lead}>Tell me what you’re building and where you’re stuck.</p>
        <a href={`mailto:${profile.email}`} className={styles.email}>
          {profile.email}
        </a>
        <p>Based in {profile.location}. I’ve worked remotely with teams in the UK, US and Singapore.</p>
        <ul className="links">
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
        </ul>
      </div>
      <Image src="/portrait.png" alt={`Portrait of ${profile.name}`} width={380} height={423} className={styles.portrait} />
    </footer>
  );
}
