import Image from "next/image";
import { isFlipped } from "@/content/route";
import type { Stop } from "@/content/stops";
import styles from "./stop-section.module.css";

type StopSectionProps = Stop & { children?: React.ReactNode };

/** One screen: the story of a project beside the part of the phone it uses. */
export function StopSection({ id, chapter, title, context, summary, points, result, links, clips, children }: StopSectionProps) {
  return (
    <section id={id} data-stop={id} className={styles.stop} data-flipped={isFlipped(chapter) || undefined}>
      <div className={styles.pin}>
        <div className={styles.story}>
          <h2>{title}</h2>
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
