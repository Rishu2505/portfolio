"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import { groups } from "@/content/route";
import { toggleMotion, useMotion } from "./motion-store";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const motion = useMotion();
  const index = useRef<HTMLDialogElement>(null);
  const close = () => index.current?.close();

  return (
    <header className={styles.header}>
      <a href="#hero" className={styles.home}>
        {profile.name}
      </a>
      <button type="button" onClick={() => index.current?.showModal()}>
        All work
      </button>
      <a href="#contact">Contact</a>
      <button type="button" onClick={toggleMotion} className={styles.motion}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
          <path d={motion ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} />
        </svg>
        <span>{motion ? "Pause motion" : "Play motion"}</span>
      </button>

      <dialog ref={index} className={styles.index} aria-label="All work" onClick={(event) => event.target === index.current && close()}>
        <div className={styles.sheet}>
          <button type="button" onClick={close} className={styles.close}>
            Close
          </button>
          {groups.map(({ id, title, stops }) => (
            <section key={id}>
              <h2>{title}</h2>
              <ul>
                {stops.map((stop) => (
                  <li key={stop.id}>
                    <a href={`#${stop.id}`} onClick={close}>
                      {stop.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h2>About me</h2>
            <ul>
              <li>
                <a href="#career" onClick={close}>
                  Experience
                </a>
              </li>
              <li>
                <a href="#skills" onClick={close}>
                  Skills
                </a>
              </li>
            </ul>
          </section>
        </div>
      </dialog>
    </header>
  );
}
