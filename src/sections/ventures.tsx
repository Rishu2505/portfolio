import type { ReactNode } from "react";
import { own } from "@/content/work";
import { ApprovalLine } from "@/toys/approval-line";
import { DeliveryMap } from "@/toys/delivery-map";
import { Dictation } from "@/toys/dictation";
import { FittingRoom } from "@/toys/fitting-room";
import { SchoolGate } from "@/toys/school-gate";
import styles from "./ventures.module.css";

const booths: Record<string, { colour: string; toy: ReactNode }> = {
  tapkro: { colour: "green", toy: <DeliveryMap /> },
  "tryon-ugc": { colour: "pink", toy: <FittingRoom /> },
  "pca-dictation": { colour: "blue", toy: <Dictation /> },
  genio: { colour: "red", toy: <SchoolGate /> },
  "video-engine": { colour: "black", toy: <ApprovalLine /> },
};

export function Ventures() {
  return (
    <section className={styles.section} aria-labelledby="ventures-title">
      <header>
        <h2 id="ventures-title" className="lettering">
          Ventures and AI
        </h2>
        <p className="lead">Each one comes with a small toy version. Go ahead and play.</p>
      </header>
      <div className={styles.grid}>
        {own.map(({ id, title, context, summary, points }) => (
          <article key={id} id={id} className={`panel ${styles.booth}`} data-colour={booths[id].colour}>
            <div className={styles.toy}>{booths[id].toy}</div>
            <div className={styles.words}>
              <h3>{title}</h3>
              <p>{context}</p>
              <p className="lead">{summary}</p>
              {points?.map((point) => (
                <p key={point}>{point}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
