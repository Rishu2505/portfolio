"use client";

import { useState } from "react";

const HONK = "honk";
/** A cheerful run of notes, like the musical horns on hill buses. */
const tune = [
  [523, 0, 0.13],
  [659, 0.14, 0.13],
  [784, 0.28, 0.13],
  [659, 0.42, 0.13],
  [784, 0.56, 0.42],
] as const;

let audio: AudioContext | undefined;

function playHorn() {
  audio ??= new AudioContext();
  void audio.resume();
  const volume = audio.createGain();
  volume.gain.value = 0.07;
  const tone = audio.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2400;
  tone.connect(volume).connect(audio.destination);
  for (const [pitch, start, length] of tune) {
    // Two reeds slightly apart give an air horn its rasp.
    for (const interval of [1, 1.26]) {
      const reed = audio.createOscillator();
      const envelope = audio.createGain();
      const from = audio.currentTime + 0.02 + start;
      reed.type = "sawtooth";
      reed.frequency.value = pitch * interval;
      envelope.gain.setValueAtTime(0, from);
      envelope.gain.linearRampToValueAtTime(1, from + 0.015);
      envelope.gain.setValueAtTime(1, from + length - 0.03);
      envelope.gain.linearRampToValueAtTime(0, from + length);
      reed.connect(envelope).connect(tone);
      reed.start(from);
      reed.stop(from + length);
    }
  }
}

export function onHonk(listener: () => void) {
  window.addEventListener(HONK, listener);
  return () => window.removeEventListener(HONK, listener);
}

export function HornButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const [honks, setHonks] = useState(0);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        playHorn();
        window.dispatchEvent(new Event(HONK));
        setHonks(honks + 1);
      }}
    >
      {/* A new key restarts the shake on every press. */}
      <span key={honks} className={honks ? "shake" : undefined}>
        {children}
      </span>
    </button>
  );
}
