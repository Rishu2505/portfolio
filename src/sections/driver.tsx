import Image from "next/image";
import { Motif } from "@/art/motif";
import { eye, paint, rosette } from "@/art/motifs";
import { profile } from "@/content/profile";
import { education } from "@/content/skills";
import styles from "./driver.module.css";

export function Driver() {
  return (
    <section id="driver" className={styles.section}>
      <div className={styles.portrait}>
        <Motif layers={rosette(paint.marigold, paint.blue, paint.white)} className={styles.halo} />
        <Image src="/portrait.png" alt={`Portrait of ${profile.name}`} width={380} height={423} />
      </div>
      <div className={styles.words}>
        <h2 className="lettering">At the wheel</h2>
        <p className="lead">I’m Mukesh, a senior engineer who likes to own the whole trip, from system design to the App Store.</p>
        <p>I started in native Android in 2016 and moved to React Native. I’ve led teams of three to five, and worked remotely with people in the UK, US and Singapore.</p>
        <h3>Licensed by</h3>
        <ul>
          {education.map(({ title, from, year }) => (
            <li key={title}>
              <strong>{title}</strong>
              {from}, {year}
            </li>
          ))}
        </ul>
      </div>
      <Motif layers={eye()} className={styles.eye} />
    </section>
  );
}
