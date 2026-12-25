"use client";

import { useEffect, useRef } from "react";
import styles from "./fit-title.module.css";

const NARROW = 62;
const WIDE = 150;
/** How much a short name may grow once it can't stretch any further. */
const MAX_GROWTH = 1.25;

/**
 * A heading that fills its container by stretching the typeface instead of
 * scaling it, so short and long names carry the same weight on screen.
 */
export function FitTitle({ as: Tag = "h2", children }: { as?: "h1" | "h2"; children: string }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = heading.current;
    const container = element?.parentElement;
    if (!element || !container) return;

    // Measured on a copy, so the visible heading can animate to its new width.
    const probe = element.cloneNode(true) as HTMLElement;
    probe.setAttribute("aria-hidden", "true");
    probe.dataset.probe = "";
    const widthAt = (stretch: number) => {
      probe.style.setProperty("--stretch", `${stretch}%`);
      return probe.getBoundingClientRect().width;
    };

    const fit = () => {
      const available = element.clientWidth;
      element.style.removeProperty("--size");
      probe.style.removeProperty("--size");
      container.append(probe);
      const size = parseFloat(getComputedStyle(element).fontSize);
      let low = NARROW;
      let high = WIDE;
      let scale = 1;
      if (widthAt(NARROW) > available) {
        scale = available / widthAt(NARROW);
        high = NARROW;
      } else if (widthAt(WIDE) < available) {
        low = WIDE;
        scale = Math.min(MAX_GROWTH, available / widthAt(WIDE));
      } else {
        for (let step = 0; step < 8; step++) {
          const middle = (low + high) / 2;
          if (widthAt(middle) > available) high = middle;
          else low = middle;
        }
      }
      probe.remove();
      element.style.setProperty("--stretch", `${Math.min(low, high).toFixed(1)}%`);
      element.style.setProperty("--size", `${(size * scale * 0.995).toFixed(1)}px`);
    };

    let lastWidth = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === lastWidth) return;
      lastWidth = entry.contentRect.width;
      fit();
    });
    document.fonts.ready.then(() => observer.observe(container));
    return () => observer.disconnect();
  }, [children]);

  return (
    <Tag ref={heading} className={styles.title}>
      {children}
    </Tag>
  );
}
