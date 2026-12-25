"use client";

import { useState } from "react";
import styles from "./toys.module.css";

/** Seven providers have to wake up in order before the app can open. */
export function StartUp() {
  const [run, setRun] = useState(0);
  return (
    <div className={styles.startUp}>
      <ol key={run} aria-label="Seven providers">
        {Array.from({ length: 7 }, (_, index) => (
          <li key={index} style={{ animationDelay: `${index * 0.22}s` }}>
            {index + 1}
          </li>
        ))}
      </ol>
      <button type="button" className="button" onClick={() => setRun(run + 1)}>
        Turn the key
      </button>
    </div>
  );
}
