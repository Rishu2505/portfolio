"use client";

import { profile } from "@/content/profile";
import { toggleMotion, useMotion } from "./motion-store";
import styles from "./site-header.module.css";

const links = [
  { label: "Apps", href: "#apps" },
  { label: "Systems", href: "#systems" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export function SiteHeader() {
  const motion = useMotion();

  return (
    <header className={styles.header}>
      <a href="#top" className={styles.home} aria-label={`${profile.name}, back to top`}>
        <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true">
          <path d="M2 22 11 3l5 9 5-9 9 19" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </a>
      <nav aria-label="Sections" className={styles.nav}>
        {links.map(({ label, href }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <button type="button" onClick={toggleMotion} className={styles.motion}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
          {motion ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M4 2l10 6-10 6z" />}
        </svg>
        <span>{motion ? "Pause motion" : "Play motion"}</span>
      </button>
    </header>
  );
}
