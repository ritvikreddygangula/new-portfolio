import Image from "next/image";
import { ProjectDisclosure } from "@/components/project-disclosure";
import { about, certified, skillCategories } from "@/data/site";

export function AboutSection() {
  return (
    <section id="about" className="wrap about" aria-labelledby="about-title" tabIndex={-1}>
      <h2 id="about-title" className="sr-only">About</h2>
      <div className="about__photo">
        <Image src="/headshot.webp" alt="Ritvik outdoors, smiling, in front of a fountain and trees" width={1200} height={1500} sizes="(min-width: 900px) 34vw, 90vw" />
      </div>
      <div className="about__words">
        <blockquote>{about.quote}</blockquote>
        <p>
          {about.bio} <a className="link" href={about.hello.href}>{about.hello.label}</a>
        </p>
        <p className="about__reach">{about.reach}</p>
        <ProjectDisclosure summary="Every tool I’ve worked with">
          <dl className="tools">
            {skillCategories.map((c) => (
              <div key={c.title}>
                <dt>{c.title}</dt>
                <dd>{c.skills.join(", ")}</dd>
              </div>
            ))}
            <div>
              <dt>Certified</dt>
              <dd>{certified}</dd>
            </div>
          </dl>
        </ProjectDisclosure>
      </div>
    </section>
  );
}
