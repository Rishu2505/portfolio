"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Clip as ClipFile } from "@/content/project";
import { useMotion } from "./motion-store";

/**
 * Clips on screen take turns, first come first served. Two videos playing at
 * once make Chrome drop the whole tab to 30 frames a second, and it stays there.
 */
type Turn = (mine: boolean) => void;
const queue: Turn[] = [];

function join(turn: Turn) {
  if (queue.push(turn) === 1) turn(true);
}

function leave(turn: Turn) {
  const position = queue.indexOf(turn);
  if (position < 0) return;
  queue.splice(position, 1);
  turn(false);
  if (position === 0) queue[0]?.(true);
}

/** Real footage of a project, over a still that shows until it plays. */
export function Clip({ file, aspect, sizes, label }: ClipFile & { sizes: string; label: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const motion = useMotion();
  const [mine, setMine] = useState(false);

  useEffect(() => {
    if (!motion) return;
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? join(setMine) : leave(setMine)), { threshold: 0.4 });
    observer.observe(frame.current!);
    return () => {
      observer.disconnect();
      leave(setMine);
    };
  }, [motion]);

  const finish = (video: HTMLVideoElement) => {
    if (queue.length > 1) {
      leave(setMine);
      join(setMine);
    } else void video.play();
  };

  return (
    <div ref={frame} className="clip" style={{ aspectRatio: aspect }}>
      <Image src={`/media/${file}.jpg`} alt={label} fill sizes={sizes} />
      {mine && (
        <video
          src={`/media/${file}.mp4`}
          autoPlay
          muted
          playsInline
          aria-hidden="true"
          onEnded={(event) => finish(event.currentTarget)}
        />
      )}
    </div>
  );
}
