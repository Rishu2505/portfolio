import Image from "next/image";
import { Stop } from "@/components/stop";
import { apps, openSource } from "@/content/apps";
import styles from "./apps.module.css";

export function Apps() {
  return (
    <div id="apps" role="region" aria-label="Apps">
      {apps.map((app, index) => (
        <Stop key={app.id} stop={`app-${app.id}`} side={index % 2 === 0 ? "left" : "right"}>
          <h2 className={styles.name}>{app.name}</h2>
          <p className={styles.summary}>{app.summary}</p>
          <p>{app.role}</p>
          <p className={styles.result}>{app.result}</p>
          <ul className="links">
            {app.links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <Still file={app.clip.file} name={app.name} aspect={app.clip.aspect} />
        </Stop>
      ))}

      <Stop stop="open-source">
        <h2 className={styles.name}>Open source</h2>
        <p>React Native builds you can read and run yourself.</p>
        <ul className={styles.projects}>
          {openSource.map(({ name, summary, href }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noreferrer">
                {name}
              </a>
              <span>{summary}</span>
            </li>
          ))}
        </ul>
      </Stop>
    </div>
  );
}

/** Shown only when the 3D scene can't run. */
function Still({ file, name, aspect }: { file: string; name: string; aspect: number }) {
  return (
    <Image
      src={`/media/${file}.jpg`}
      alt={`${name} on screen`}
      width={1120}
      height={Math.round(1120 / aspect)}
      sizes="(max-width: 48rem) 90vw, 45vw"
      className={styles.still}
    />
  );
}
