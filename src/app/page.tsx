import { SiteHeader } from "@/components/site-header";
import { Stage } from "@/components/stage";
import { profile } from "@/content/profile";
import { About } from "@/sections/about";
import { Apps } from "@/sections/apps";
import { Contact } from "@/sections/contact";
import { Experience } from "@/sections/experience";
import { Hero } from "@/sections/hero";
import { Skills } from "@/sections/skills";
import { Systems } from "@/sections/systems";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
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
        <About />
        <Apps />
        <Systems />
        <Experience />
        <Skills />
      </main>
      <Contact />
    </>
  );
}
