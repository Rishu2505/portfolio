import { useId } from "react";
import { MotifLayers } from "./motif";
import { lotus, paint, rosette } from "./motifs";
import styles from "./frieze.module.css";

const { red, marigold, green, blue, pink, white, black } = paint;

const patterns = {
  flowers: (
    <>
      <rect width="120" height="80" fill={black} />
      <path d="M0 0h120v10H0zM0 70h120v10H0z" fill={marigold} />
      <g transform="translate(30 40) scale(.27)">
        <MotifLayers layers={rosette()} />
      </g>
      <g transform="translate(90 40) scale(.27)">
        <MotifLayers layers={rosette(green, white, marigold)} />
      </g>
    </>
  ),
  lotus: (
    <>
      <rect width="120" height="80" fill={marigold} />
      <path d="M0 0a30 26 0 0 0 60 0a30 26 0 0 0 60 0z" fill={red} stroke={white} strokeWidth="4" />
      <path d="M0 74h120v6H0z" fill={black} />
      <g transform="translate(60 48) scale(.34)">
        <MotifLayers layers={lotus()} />
      </g>
      <g transform="translate(0 52) scale(.2)">
        <MotifLayers layers={rosette(blue, marigold, white)} />
      </g>
      <g transform="translate(120 52) scale(.2)">
        <MotifLayers layers={rosette(blue, marigold, white)} />
      </g>
    </>
  ),
  diamonds: (
    <>
      <rect width="120" height="80" fill={white} />
      <path d="M0 0h120v9H0zM0 71h120v9H0z" fill={green} />
      <path d="M30 9l30 31-30 31L0 40zM90 9l30 31-30 31-30-31z" fill={pink} stroke={black} strokeWidth="3" />
      <path d="M30 22l17 18-17 18-17-18zM90 22l17 18-17 18-17-18z" fill={marigold} />
      <path d="M30 32l8 8-8 8-8-8zM90 32l8 8-8 8-8-8z" fill={blue} />
    </>
  ),
} as const;

/** A painted border between sections. It slides sideways as the page scrolls. */
export function Frieze({ pattern }: { pattern: keyof typeof patterns }) {
  const id = useId();
  return (
    <div className={styles.frieze} aria-hidden="true">
      <svg width="100%" height="80">
        <defs>
          <pattern id={id} width="120" height="80" patternUnits="userSpaceOnUse">
            {patterns[pattern]}
          </pattern>
        </defs>
        <rect width="100%" height="80" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}
