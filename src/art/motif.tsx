import type { Layer } from "./motifs";

type MotifProps = { layers: readonly Layer[]; className?: string };

/** Decorative by design, so it stays hidden from assistive technology. */
export function Motif({ layers, className }: MotifProps) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true">
      <MotifLayers layers={layers} />
    </svg>
  );
}

export const MotifLayers = ({ layers }: MotifProps) =>
  layers.map(({ d, fill, stroke, width }, index) => (
    <path key={index} d={d} fill={fill} stroke={stroke} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
  ));
