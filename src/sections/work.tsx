import { StopSection } from "@/components/stop-section";
import { groups } from "@/content/route";

export function Work() {
  return groups.map(({ id, title, stops }) => (
    <div key={id} role="region" aria-label={title}>
      {stops.map((stop) => (
        <StopSection key={stop.id} {...stop} />
      ))}
    </div>
  ));
}
