import { SiteHeader } from "@/components/site-header";
import { Stage } from "@/components/stage";
import { profile } from "@/content/profile";
import { Career } from "@/sections/career";
import { Contact } from "@/sections/contact";
import { Earlier } from "@/sections/earlier";
import { Hero } from "@/sections/hero";
import { Skills } from "@/sections/skills";
import { Work } from "@/sections/work";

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
      <Stage />
      <SiteHeader />
      <main>
        <Hero />
        <Work />
        <Earlier />
        <Career />
        <Skills />
      </main>
      <Contact />
    </>
  );
}
