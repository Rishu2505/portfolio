import { profile } from "@/content/profile";
import styles from "./contact.module.css";

export function Contact() {
  return (
    <footer id="contact" data-stop="contact" className={styles.contact}>
      <h2 className={styles.heading}>Tell me what you’re building</h2>
      <div className={styles.details}>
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
    </footer>
  );
}
