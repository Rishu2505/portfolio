"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Motif } from "@/art/motif";
import { charm, rosette } from "@/art/motifs";
import { HornButton, onHonk } from "@/components/horn";
import { useMotion } from "@/components/motion-store";
import { profile } from "@/content/profile";
import type { Ride as RideScene } from "@/scene/ride";
import styles from "./ride.module.css";

/** One crate each, stacked from the floor up. */
const cargo = ["Spontaneous", "STRNG", "EasyEd", "TapKro", "Agrim", "TryOn UGC", "Genio", "Lukoil", "Video Engine", "Liecoin", "Force For Good", "Meetn"];

export function Ride() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<RideScene | null>(null);
  const motion = useMotion();
  const latestMotion = useRef(motion);

  useEffect(() => {
    latestMotion.current = motion;
    scene.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    const root = document.documentElement;
    let cancelled = false;
    root.dataset.scene = "loading";
    Promise.all([import("@/scene/ride"), document.fonts.ready])
      .then(([{ createRide }]) => {
        if (cancelled || !canvas.current || !track.current) return;
        scene.current = createRide(canvas.current, {
          track: track.current,
          cargo,
          motion: latestMotion.current,
          onReady: () => (root.dataset.scene = "on"),
        });
      })
      .catch((error) => {
        // Without WebGL the opening becomes a still picture.
        console.warn("3D scene unavailable", error);
        root.dataset.scene = "off";
      });
    const stopListening = onHonk(() => scene.current?.honk());
    return () => {
      cancelled = true;
      stopListening();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <section ref={track} id="top" className={styles.ride}>
      <div className={styles.stage}>
        <div className={styles.rays} />
        <canvas ref={canvas} aria-hidden="true" />
        <div className={styles.still}>
          <Motif layers={rosette()} />
          <Image src="/portrait.png" alt={`Portrait of ${profile.name}`} width={380} height={423} />
        </div>
        <Motif layers={charm()} className={styles.charm} />
      </div>

      <div className={styles.opening}>
        <h1 className="lettering">{profile.name}</h1>
        <p>{profile.intro}</p>
        <div className={styles.actions}>
          <a href="#strng" className="button">
            See what’s on board
          </a>
          <HornButton className="button">Horn OK please</HornButton>
        </div>
      </div>
      <p className={`${styles.caption} ${styles.side}`}>Ten years of shipping other people’s ideas, and a few of my own.</p>
      <p className={`${styles.caption} ${styles.rear}`}>Let’s open it up.</p>
    </section>
  );
}
