import type { Project } from "@/content/project";

export function Links({ links }: Pick<Project, "links">) {
  if (!links) return null;
  return (
    <ul className="links">
      {links.map(({ label, href }) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
