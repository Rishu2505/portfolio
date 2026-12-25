import { Frieze } from "@/art/frieze";
import { SiteHeader } from "@/components/site-header";
import { profile } from "@/content/profile";
import { Clients } from "@/sections/clients";
import { Contact } from "@/sections/contact";
import { Driver } from "@/sections/driver";
import { Earlier } from "@/sections/earlier";
import { Menu } from "@/sections/menu";
import { Ride } from "@/sections/ride";
import { Road } from "@/sections/road";
import { Strng } from "@/sections/strng";
import { Ventures } from "@/sections/ventures";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: "STRNG" },
  description: profile.description,
  url: profile.url,
  sameAs: [profile.github, profile.linkedin],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <SiteHeader />
      <main>
        <Ride />
        <Frieze pattern="flowers" />
        <Strng />
        <Frieze pattern="lotus" />
        <Clients />
        <Frieze pattern="diamonds" />
        <Ventures />
        <Frieze pattern="flowers" />
        <Earlier />
        <Frieze pattern="lotus" />
        <Driver />
        <Frieze pattern="diamonds" />
        <Road />
        <Menu />
        <Frieze pattern="flowers" />
      </main>
      <Contact />
    </>
  );
}
