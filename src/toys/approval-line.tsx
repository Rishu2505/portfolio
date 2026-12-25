"use client";

import { useState } from "react";
import styles from "./toys.module.css";

const steps = ["Script", "Footage", "Voice", "Edit"];

/** Machines do four steps. A person does the last one. */
export function ApprovalLine() {
  const [approved, setApproved] = useState(false);
  return (
    <div>
      <div className={styles.film}>
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p role="status">{approved && <span className={styles.stamp}>Published</span>}</p>
      </div>
      <div className={styles.controls}>
        <button type="button" className="button" onClick={() => setApproved(!approved)}>
          {approved ? "Make another" : "Approve it"}
        </button>
        <p>Nothing goes out until you do.</p>
      </div>
    </div>
  );
}
