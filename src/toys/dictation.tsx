"use client";

import { useEffect, useState } from "react";
import styles from "./toys.module.css";

const report = [
  { part: "Roof", finding: "Two loose tiles on the north side." },
  { part: "Stairwell", finding: "Handrail needs refixing on level two." },
  { part: "Boiler room", finding: "Dry, with no visible leaks." },
];

/** Speech turns into a finished report, one line at a time. */
export function Dictation() {
  const [lines, setLines] = useState(report.length);
  const talking = lines < report.length;

  useEffect(() => {
    if (!talking) return;
    const timer = setTimeout(() => setLines(lines + 1), 1100);
    return () => clearTimeout(timer);
  }, [lines, talking]);

  return (
    <div>
      <div className={styles.wave} data-talking={talking} aria-hidden="true">
        {Array.from({ length: 28 }, (_, index) => (
          <i key={index} style={{ height: `${28 + 70 * Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.6))}%`, animationDelay: `${-index * 0.13}s` }} />
        ))}
      </div>
      <dl className={styles.report} role="status">
        {report.map(({ part, finding }, index) => (
          <div key={part}>
            <dt>{part}</dt>
            <dd>{index < lines ? finding : index === lines ? "Listening…" : ""}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.controls}>
        <button type="button" className="button" disabled={talking} onClick={() => setLines(0)}>
          Dictate a report
        </button>
        <p>Made-up building, for show.</p>
      </div>
    </div>
  );
}
