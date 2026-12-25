import { Motif } from "@/art/motif";
import { eye, lotus, paint, peacock, rosette } from "@/art/motifs";
import { Clip } from "@/components/clip";
import { Links } from "@/components/links";
import { client, openSource } from "@/content/work";
import styles from "./clients.module.css";

const looks = [
  { colour: "marigold", art: peacock() },
  { colour: "pink", art: rosette(paint.marigold, paint.red, paint.white) },
  { colour: "green", art: lotus(paint.marigold, paint.white) },
  { colour: "red", art: eye() },
] as const;

export function Clients() {
  return (
    <section className={styles.section} aria-labelledby="clients-title">
      <h2 id="clients-title" className="lettering">
        Shipped for clients
      </h2>
      <div className={styles.grid}>
        {client.map(({ id, title, context, summary, points, result, links, clips }, index) => (
          <article key={id} id={id} className={`panel ${styles.card}`} data-colour={looks[index].colour}>
            <div className={styles.screen}>
              {clips?.map((clip) => (
                <Clip key={clip.file} {...clip} label={`The ${title} website`} sizes="(max-width: 60rem) 90vw, 45vw" />
              ))}
            </div>
            <Motif layers={looks[index].art} className={styles.art} />
            <h3>{title}</h3>
            <p>{context}</p>
            <p className="lead">{summary}</p>
            {points?.map((point) => (
              <p key={point}>{point}</p>
            ))}
            {result && <p className="badge">{result}</p>}
            <Links links={links} />
          </article>
        ))}
      </div>

      <article id={openSource.id} className={styles.open}>
        <div>
          <h3 className="lettering">{openSource.title}</h3>
          <p className="lead">{openSource.context}</p>
        </div>
        <ul className={styles.phones}>
          {openSource.clips?.map((clip, index) => {
            const link = openSource.links![index];
            return (
              <li key={clip.file}>
                <a href={link.href} target="_blank" rel="noreferrer">
                  <Clip {...clip} label="" sizes="(max-width: 60rem) 45vw, 18vw" />
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      </article>
    </section>
  );
}
