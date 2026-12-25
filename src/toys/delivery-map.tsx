"use client";

import { useRef, useState } from "react";
import { MotifLayers } from "@/art/motif";
import { paint, rosette } from "@/art/motifs";
import styles from "./toys.module.css";

const shops = [
  { x: 90, y: 80 },
  { x: 480, y: 90 },
  { x: 130, y: 285 },
  { x: 500, y: 300 },
];

type Point = { x: number; y: number };

/** Pick a spot on the map and the nearest shop sends a rider. */
export function DeliveryMap() {
  const [home, setHome] = useState<Point>({ x: 330, y: 215 });
  const [trip, setTrip] = useState(0);
  const map = useRef<SVGSVGElement>(null);

  const deliver = (point: Point) => {
    setHome(point);
    setTrip(trip + 1);
  };
  const shop = shops.reduce((best, next) => (Math.hypot(next.x - home.x, next.y - home.y) < Math.hypot(best.x - home.x, best.y - home.y) ? next : best));
  const route = `M${shop.x} ${shop.y}Q${home.x} ${shop.y} ${home.x} ${home.y}`;

  return (
    <div>
      <svg
        ref={map}
        viewBox="0 0 600 380"
        className={styles.map}
        aria-hidden="true"
        onClick={(event) => {
          const box = map.current!.getBoundingClientRect();
          deliver({ x: ((event.clientX - box.left) / box.width) * 600, y: ((event.clientY - box.top) / box.height) * 380 });
        }}
      >
        <rect width="600" height="380" fill="#9ed67a" />
        <path d="M0 130L70 40l60 70 80-100 90 110 70-80 80 90 60-60 90 70V0H0z" fill="#5fae6a" />
        <path d="M70 40l22 26-18-4-22 6zM210 10l26 32-22-6-28 8zM370 40l20 24-16-4-22 4z" fill={paint.white} />
        <path d="M-10 350C120 250 200 390 330 300S520 180 610 230" fill="none" stroke={paint.sky} strokeWidth="30" />
        <g fill="none" stroke={paint.white} strokeWidth="13" strokeLinecap="round">
          <path d="M-10 190H610M200-10V390M400-10V390M-10 60Q300 120 610 50" />
        </g>
        <path d={route} fill="none" stroke={paint.black} strokeWidth="12" strokeLinecap="round" />
        <path d={route} fill="none" stroke={paint.marigold} strokeWidth="6" strokeLinecap="round" strokeDasharray="2 12" />
        {shops.map(({ x, y }) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <path d="M-26-10H26V26H-26z" fill={paint.white} stroke={paint.black} strokeWidth="4" />
            <path d="M-32-10L-24-30H24L32-10z" fill={paint.red} stroke={paint.black} strokeWidth="4" />
            <path d="M-7 8H7V26H-7z" fill={paint.blue} />
          </g>
        ))}
        <g transform={`translate(${home.x} ${home.y})`}>
          <path d="M0 0C-8-22-28-34-28-56A28 28 0 0 1 28-56C28-34 8-22 0 0z" fill={paint.pink} stroke={paint.black} strokeWidth="4" />
          <g transform="translate(0 -56) scale(.17)">
            <MotifLayers layers={rosette()} />
          </g>
        </g>
        <g key={trip} className={styles.rider} style={{ offsetPath: `path("${route}")` }}>
          <circle cx="-13" cy="9" r="8" fill={paint.black} />
          <circle cx="14" cy="9" r="8" fill={paint.black} />
          <path d="M-20 4H6L12-14H18L16 6H-20zM-22-20H-2V2H-22z" fill={paint.red} stroke={paint.black} strokeWidth="3" />
          <circle cx="4" cy="-23" r="8" fill={paint.marigold} stroke={paint.black} strokeWidth="3" />
        </g>
      </svg>
      <div className={styles.controls}>
        <button type="button" className="button" onClick={() => deliver({ x: 60 + Math.random() * 480, y: 110 + Math.random() * 240 })}>
          Send a parcel
        </button>
        <p>Or tap anywhere on the map.</p>
      </div>
    </div>
  );
}
