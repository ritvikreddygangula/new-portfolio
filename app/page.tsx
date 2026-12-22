import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { WorkSection } from "@/components/sections/work-section";
import { KnotHero } from "@/components/stages/knot-stage";

export default function Home() {
  return (
    <>
      <KnotHero />
      <WorkSection />
      <ExperienceSection />
      <AboutSection />
      <ContactSection />
    </>
  );
}
