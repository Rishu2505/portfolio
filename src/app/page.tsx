import { Labels } from "@/components/labels";
import { SiteHeader } from "@/components/site-header";
import { Stage } from "@/components/stage";
import { profile } from "@/content/profile";
import { Career } from "@/sections/career";
import { Contact } from "@/sections/contact";
import { Hero } from "@/sections/hero";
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
      <Labels />
      <SiteHeader />
      <main>
        <Hero />
        <Work />
        <Career />
      </main>
      <Contact />
    </>
  );
}
