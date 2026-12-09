import Image from "next/image";
import { SectionHead } from "@/components/section-head";
import { about } from "@/data/site";

export function AboutSection() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title" tabIndex={-1}>
      <SectionHead id="about" title="Behind the systems." />

      <div className="about__editorial">
        <div className="about__voice">
          <p className="about__statement">{about.statement}</p>
          <figure className="about__practice">
            <span className="dojo__belt" aria-hidden="true"><i /></span>
            <blockquote>“{about.karate.text}”</blockquote>
            <figcaption>{about.karate.title}</figcaption>
          </figure>
        </div>

        <dl className="facts about__facts">
          {about.facts.map((fact) => (
            <div key={fact.term} className="facts__row">
              <dt>{fact.term}</dt>
              <dd>
                {fact.detail}
                {fact.badge && (
                  <Image src="/certifications/aws-ccp-badge.png" alt="" width={24} height={24} className="facts__badge" />
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <aside className="about__now" aria-labelledby="now-title">
        <div>
          <h3 id="now-title">Now exploring</h3>
          <p>Last updated {about.now.updated}</p>
        </div>
        <ul>{about.now.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
        <a className="link" href={about.now.cta.href}>{about.now.cta.label}</a>
      </aside>
    </section>
  );
}
