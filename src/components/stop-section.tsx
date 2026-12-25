import Image from "next/image";
import type { Stop } from "@/content/stops";
import { FitTitle } from "./fit-title";
import styles from "./stop-section.module.css";

type StopSectionProps = Omit<Stop, "chapter" | "shape"> & { as?: "h1" | "h2"; children?: React.ReactNode };

/** One screen: a title along the bottom, the story beside whatever the swarm is showing. */
export function StopSection({ id, as, title, context, summary, points, result, links, clips, children }: StopSectionProps) {
  return (
    <section id={id} data-stop={id} className={styles.stop}>
      <div className={styles.pin}>
        <div className={styles.title}>
          <FitTitle as={as}>{title}</FitTitle>
        </div>
        <div className={styles.story}>
          {context && <p className={styles.context}>{context}</p>}
          {summary && <p className={styles.summary}>{summary}</p>}
          {points?.map((point) => <p key={point}>{point}</p>)}
          {result && <p className={styles.result}>{result}</p>}
          {links && (
            <ul className="links">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {children}
        </div>
        {clips && (
          // Shown only when the 3D scene can't run.
          <div className="still">
            {clips.map(({ file, aspect }) => (
              <Image key={file} src={`/media/${file}.jpg`} alt="" width={1120} height={Math.round(1120 / aspect)} sizes="45vw" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
