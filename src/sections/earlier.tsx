import { MotifLayers } from "@/art/motif";
import { labels, paint } from "@/art/motifs";
import { earlier } from "@/content/work";
import styles from "./earlier.module.css";

const inks = [
  [paint.marigold, "#ffcf57"],
  [paint.sky, "#8fd8f7"],
  [paint.marigold, "#ff9a1f"],
  [paint.pink, "#f04b93"],
  [paint.red, "#e2392f"],
  [paint.blue, "#2f82cf"],
];

const rays = Array.from({ length: 12 }, (_, index) => {
  const at = (turn: number) => `${Math.round(Math.cos(turn) * 1700) / 10} ${Math.round(Math.sin(turn) * 1700) / 10}`;
  const angle = (index / 12) * Math.PI * 2;
  return `M0 0L${at(angle)}L${at(angle + Math.PI / 12)}z`;
}).join("");

export function Earlier() {
  return (
    <section className={styles.section} aria-labelledby="earlier-title">
      <h2 id="earlier-title" className="lettering">
        Earlier work
      </h2>
      <ul className={styles.boxes}>
        {earlier.map(({ id, title, context, summary, result }, index) => (
          <li key={id} id={id}>
            <div className={styles.box} aria-hidden="true">
              <div className={styles.tray}>
                {Array.from({ length: 9 }, (_, match) => (
                  <i key={match} />
                ))}
              </div>
              <svg viewBox="-150 -100 300 200" className={styles.sleeve}>
                <rect x="-150" y="-100" width="300" height="200" fill={paint.black} />
                <rect x="-143" y="-93" width="286" height="186" fill={paint.white} />
                <svg x="-135" y="-85" width="270" height="170" viewBox="-135 -85 270 170">
                  <rect x="-135" y="-85" width="270" height="170" fill={inks[index][0]} />
                  <path d={rays} fill={inks[index][1]} />
                  <g transform="translate(0 -14) scale(.62)">
                    <MotifLayers layers={labels[id]()} />
                  </g>
                </svg>
                <path d="M-150 100V62H150V100z" fill={paint.black} />
                <text x="0" y="90" textAnchor="middle" fill={paint.marigold} className={styles.name}>
                  {title}
                </text>
              </svg>
            </div>
            <h3>{title}</h3>
            <p>{context}</p>
            <p>{summary}</p>
            {result && <p className="badge">{result}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
