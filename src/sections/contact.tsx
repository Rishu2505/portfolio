import { StopSection } from "@/components/stop-section";
import { profile } from "@/content/profile";
import styles from "./contact.module.css";

export function Contact() {
  return (
    <footer>
      <StopSection
        id="contact"
        chapter="contact"
        title="Let’s talk"
        summary="Tell me what you’re building and where you’re stuck."
      >
        <p>
          <a href={`mailto:${profile.email}`} className={styles.email}>
            {profile.email}
          </a>
        </p>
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
      </StopSection>
    </footer>
  );
}
