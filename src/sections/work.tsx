import Image from "next/image";
import { Story } from "@/components/story";
import { stops } from "@/content/route";
import styles from "./work.module.css";

export function Work() {
  return stops.map(({ id, tone, flipped, title, context, summary, points, result, links, clips }) => (
    <Story
      key={id}
      id={id}
      tone={tone}
      flipped={flipped}
      still={clips?.map(({ file, aspect }) => (
        <Image key={file} src={`/media/${file}.jpg`} alt="" width={1120} height={Math.round(1120 / aspect)} sizes="45vw" />
      ))}
    >
      <h2>{title}</h2>
      <p>{context}</p>
      {summary && <p className={styles.summary}>{summary}</p>}
      {points?.map((point) => (
        <p key={point}>{point}</p>
      ))}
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
    </Story>
  ));
}
