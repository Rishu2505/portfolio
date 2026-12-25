"use client";

import { useEffect, useState } from "react";
import styles from "./toys.module.css";

const sets = ["Set 1: 60 kg, 10 reps", "Set 2: 70 kg, 8 reps", "Set 3: 80 kg, 6 reps", "Set 4: 80 kg, 5 reps"];

/** Log some sets, kill the app, and watch them come back. */
export function KillSwitch() {
  const [done, setDone] = useState(2);
  const [killed, setKilled] = useState(false);

  useEffect(() => {
    if (!killed) return;
    const timer = setTimeout(() => setKilled(false), 1400);
    return () => clearTimeout(timer);
  }, [killed]);

  return (
    <div className={styles.workout}>
      <div className={styles.handset} role="status">
        {killed ? (
          <p className={styles.dead}>App killed. Opening it again…</p>
        ) : (
          <ul>
            {sets.map((set, index) => (
              <li key={set} data-done={index < done}>
                {set}
                {index < done && <b>Saved</b>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.controls}>
        <button type="button" className="button" disabled={killed} onClick={() => setDone(done === sets.length ? 0 : done + 1)}>
          {done === sets.length ? "Start over" : "Log a set"}
        </button>
        <button type="button" className="button" disabled={killed} onClick={() => setKilled(true)}>
          Kill the app
        </button>
      </div>
    </div>
  );
}
