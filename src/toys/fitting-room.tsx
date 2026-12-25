"use client";

import { useState } from "react";
import { MotifLayers } from "@/art/motif";
import { eye, lotus, paint, peacock, rosette } from "@/art/motifs";
import styles from "./toys.module.css";

const fabrics = [
  { name: "Marigold", ground: paint.blue, art: rosette() },
  { name: "Lotus", ground: paint.marigold, art: lotus() },
  { name: "Peacock", ground: paint.white, art: peacock() },
  { name: "Eye", ground: paint.red, art: eye() },
];

const shirt = "M150 62Q200 96 250 62L300 84L372 158L322 206L294 180V350H106V180L78 206L28 158L100 84z";

/** Swap the fabric on the shirt. */
export function FittingRoom() {
  const [choice, setChoice] = useState(0);
  const { ground, art } = fabrics[choice];
  return (
    <div>
      <svg viewBox="0 0 400 372" className={styles.shirt} aria-hidden="true">
        <defs>
          <pattern id="fabric" width="76" height="76" patternUnits="userSpaceOnUse">
            <rect width="76" height="76" fill={ground} />
            <g transform="translate(38 38) scale(.32)">
              <MotifLayers layers={art} />
            </g>
          </pattern>
        </defs>
        <path d="M200 20V44M200 44L96 86H304z" fill="none" stroke={paint.marigold} strokeWidth="8" strokeLinejoin="round" />
        <g key={choice} className={styles.garment}>
          <path d={shirt} fill="url(#fabric)" stroke={paint.black} strokeWidth="8" strokeLinejoin="round" />
          <path d="M150 62Q200 96 250 62L240 58Q200 80 160 58z" fill={paint.white} stroke={paint.black} strokeWidth="5" strokeLinejoin="round" />
          <path d="M106 180V214M294 180V214" stroke={paint.black} strokeWidth="6" />
        </g>
      </svg>
      <fieldset className={styles.choices}>
        <legend>Try on a fabric</legend>
        {fabrics.map(({ name }, index) => (
          <label key={name}>
            <input type="radio" name="fabric" checked={choice === index} onChange={() => setChoice(index)} />
            {name}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
