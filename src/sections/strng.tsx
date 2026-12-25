import { Motif } from "@/art/motif";
import { lotus, peacock, rosette } from "@/art/motifs";
import { Links } from "@/components/links";
import { strng } from "@/content/work";
import { KillSwitch } from "@/toys/kill-switch";
import { StartUp } from "@/toys/start-up";
import styles from "./strng.module.css";

const [role, data, platform] = strng;

const gauges = [
  { value: "14M+", label: "people in the community", fill: 0.92 },
  { value: "50+", label: "typed GraphQL operations in sync", fill: 0.62 },
  { value: "35%", label: "faster initial load on the web, roughly", fill: 0.35 },
];

export function Strng() {
  return (
    <section id="strng" className={styles.section}>
      <Motif layers={rosette("#a3140e", "#b81a13", "#8f100b").slice(1, 5)} className={styles.backdrop} />
      <header>
        <h2 className="lettering">{role.title}</h2>
        <div>
          <p>{role.context}</p>
          <p className="lead">{role.summary}</p>
        </div>
      </header>

      <div className={styles.grid}>
        <article className={`panel ${styles.role}`} data-colour="pink">
          <Motif layers={peacock()} className={styles.peacock} />
          {role.points?.map((point) => (
            <p key={point} className="lead">
              {point}
            </p>
          ))}
          <Links links={role.links} />
        </article>

        <article id={data.id} className={`panel ${styles.data}`} data-colour="marigold">
          <h3>{data.title}</h3>
          <p className="lead">{data.summary}</p>
          <KillSwitch />
          <ul className={styles.stores}>
            {data.points?.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>

        <article id={platform.id} className={`panel ${styles.platform}`} data-colour="blue">
          <h3>{platform.title}</h3>
          <p>{platform.summary}</p>
          <StartUp />
          <p>{platform.points?.[0]}</p>
        </article>

        <div className={`panel ${styles.gauges}`} data-colour="black">
          {gauges.map(({ value, label, fill }) => (
            <figure key={value}>
              <svg viewBox="0 0 200 128" aria-hidden="true">
                <path d="M20 112A80 80 0 0 1 180 112" className={styles.dial} />
                <path d="M20 112A80 80 0 0 1 180 112" pathLength="1" className={styles.level} style={{ strokeDasharray: `${fill} 1` }} />
                <path d="M100 112L34 112" className={styles.needle} style={{ rotate: `${fill * 180}deg` }} />
                <circle cx="100" cy="112" r="11" />
              </svg>
              <figcaption>
                <strong>{value}</strong>
                {label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <Motif layers={lotus()} className={styles.lotus} />
    </section>
  );
}
