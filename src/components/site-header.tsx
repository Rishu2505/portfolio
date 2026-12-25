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
      <a href="#top" className={styles.home}>
        {profile.name}
      </a>
      <button type="button" onClick={() => index.current?.showModal()}>
        All work
      </button>
      <a href="#contact">Contact</a>
      <button type="button" onClick={toggleMotion} className={styles.motion}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
          <path d={motion ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M4 2l10 6-10 6z"} />
        </svg>
        <span>{motion ? "Pause motion" : "Play motion"}</span>
      </button>

      <dialog ref={index} data-tone="light" className={styles.index} aria-label="All work">
        <div className={styles.sheet}>
          <button type="button" onClick={close} className={styles.close}>
            Close
          </button>
          {groups.map(({ title, items }) => (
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
