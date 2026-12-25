"use client";

import { useEffect, useRef } from "react";
import type { World } from "@/scene/world";
import { useMotion } from "./motion-store";
import styles from "./stage.module.css";

/** The sky and the 3D valley, fixed behind the page content. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const motion = useMotion();
  const latestMotion = useRef(motion);

  useEffect(() => {
    latestMotion.current = motion;
    world.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    const root = document.documentElement;
    let cancelled = false;
    root.dataset.scene = "loading";

    Promise.all([import("@/scene/world"), document.fonts.ready])
      .then(([{ createWorld }]) => {
        if (cancelled || !canvas.current) return;
        world.current = createWorld(canvas.current, {
          motion: latestMotion.current,
          onReady: () => (root.dataset.scene = "on"),
        });
      })
      .catch((error) => {
        // Without WebGL the page falls back to still images of each project.
        console.warn("3D scene unavailable", error);
        root.dataset.scene = "off";
      });

    return () => {
      cancelled = true;
      world.current?.dispose();
      world.current = null;
    };
  }, []);

  return (
    <div aria-hidden="true">
      <div className={styles.sky} />
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
