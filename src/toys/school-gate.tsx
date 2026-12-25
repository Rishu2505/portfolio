"use client";

import { useState } from "react";
import styles from "./toys.module.css";

const roles = ["Parent", "Teacher", "School admin"];
const doors = [
  { name: "One child’s progress", opens: [0, 1] },
  { name: "The whole class", opens: [1, 2] },
  { name: "School settings", opens: [2] },
];

/** One rule decides which doors open for whom. */
export function SchoolGate() {
  const [role, setRole] = useState(1);
  return (
    <div>
      <ul className={styles.doors}>
        {doors.map(({ name, opens }) => {
          const open = opens.includes(role);
          return (
            <li key={name} data-open={open}>
              <span className={styles.doorway} aria-hidden="true">
                <i />
              </span>
              {name}
              <b>{open ? "Open" : "Closed"}</b>
            </li>
          );
        })}
      </ul>
      <fieldset className={styles.choices}>
        <legend>Walk in as a</legend>
        {roles.map((name, index) => (
          <label key={name}>
            <input type="radio" name="role" checked={role === index} onChange={() => setRole(index)} />
            {name}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
