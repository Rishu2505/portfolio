"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import { groups } from "@/content/work";
import { HornButton } from "./horn";
import { toggleMotion, useMotion } from "./motion-store";
import styles from "./site-header.module.css";

const about = [
  { id: "driver", title: "At the wheel" },
  { id: "career", title: "The road so far" },
  { id: "skills", title: "Today’s menu" },
  { id: "contact", title: "Let’s talk" },
];

export function SiteHeader() {
  const motion = useMotion();
  const index = useRef<HTMLDialogElement>(null);
  const close = () => index.current?.close();

  useEffect(() => {
    document.documentElement.dataset.motion = motion ? "on" : "off";
  }, [motion]);

  return (
    <header className={styles.header}>
      <a href="#top" className={styles.home}>
        {profile.name}
      </a>
      <button type="button" onClick={() => index.current?.showModal()}>
        All work
      </button>
      <a href="#contact" className={styles.contact}>
        Contact
      </a>
      <HornButton className={styles.icon}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
          <path d="M2 9v6h4l9 5V4L6 9zM18 8a6 6 0 0 1 0 8M20.5 5a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <b>Sound the horn</b>
      </HornButton>
      <button type="button" onClick={toggleMotion} className={styles.icon}>
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path d={motion ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} />
        </svg>
        <b>{motion ? "Pause motion" : "Play motion"}</b>
      </button>

      <dialog ref={index} className={styles.index} aria-label="All work" onClick={(event) => event.target === index.current && close()}>
        <div className={styles.receipt}>
          <button type="button" onClick={close} className={styles.close}>
            Close
          </button>
          <p className={styles.heading}>Goods on board</p>
          {[...groups.map(({ title, projects }) => ({ title, items: projects })), { title: "The rest of the trip", items: about }].map(({ title, items }) => (
            <section key={title}>
              <h2>{title}</h2>
              <ul>
                {items.map(({ id, title: name }) => (
                  <li key={id}>
                    <a href={`#${id}`} onClick={close}>
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </dialog>
    </header>
  );
}
