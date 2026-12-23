import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { CopyEmail } from "@/components/copy-email";
import { Code } from "@/components/github";
import { StopLink } from "@/components/header";
import { MapLink } from "@/components/map";
import { Play } from "@/components/play";
import { Rail } from "@/components/rail";
import { Rich } from "@/components/rich";
import { about, contact, experiences, featured, hero, incomingExperience, projects, site, skillCategories } from "@/data/site";

const stars = featured.map((slug) => projects.find((p) => p.slug === slug)!);
const others = projects.filter((p) => !featured.includes(p.slug));
const stops = [
  { view: "town", id: "town", name: "The town" },
  ...stars.map((p, i) => ({ view: p.slug, id: i ? p.slug : "work", name: p.title })),
  { view: "rooftops", id: "more", name: "More projects" },
  { view: "harbour", id: "experience", name: "Experience" },
  { view: "about", id: "about", name: "About" },
  { view: "contact", id: "contact", name: "Contact" },
];

export default function Home() {
  return (
    <>
      <section id="town" tabIndex={-1} className="stop stop--open" data-view="town">
        <div className="hello">
          <h1>
            Ritvik Reddy <br />
            Gangula
          </h1>
          <p className="hello__line">{hero.line}</p>
          <p className="hello__who">{hero.who}</p>
          <div className="row">
            <StopLink id="work" className="btn">
              <span>Walk through my projects</span>
            </StopLink>
            <a className="link" href={site.resume} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
          </div>
          <p className="hello__key">Each building is a project. Each boat is a job.</p>
          <MapLink className="hello__all">See all eight projects</MapLink>
        </div>
      </section>

      {stars.map((p, i) => (
        <section key={p.slug} id={i ? p.slug : "work"} tabIndex={-1} className="stop" data-view={p.slug} aria-labelledby={`t-${p.slug}`}>
          <article className="card">
            {p.github ? <Code href={p.github} title={p.title} /> : null}
            <p className="card__place">{p.place}</p>
            <h2 id={`t-${p.slug}`}>{p.title}</h2>
            <p className="card__line">{p.line}</p>
            <Play slug={p.slug} />
            <div className="card__foot">
              <p className="proof">
                <b>{p.proof!.value}</b> {p.proof!.label}
              </p>
              <Link className="btn btn--soft" href={`/work/${p.slug}`} aria-label={`Step inside ${p.title}`}>
                <span>Step inside</span>
              </Link>
            </div>
          </article>
        </section>
      ))}

      <section id="more" tabIndex={-1} className="stop" data-view="rooftops" aria-labelledby="t-more">
        <div className="card card--wide">
          <h2 id="t-more">Five more doors</h2>
          <ul className="doors">
            {others.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="tile">
                  <span className="tile__pic">
                    <Image src={`/town/day/${p.slug}-thumb.webp`} alt="" width={420} height={247} sizes="(max-width: 700px) 90vw, 280px" />
                  </span>
                  <b>{p.title}</b>
                  <i>{p.line}</i>
                </Link>
                {p.github ? <Code href={p.github} title={p.title} short /> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="experience" tabIndex={-1} className="stop" data-view="harbour" aria-labelledby="t-exp">
        <div className="card">
          <p className="card__place">The harbour</p>
          <h2 id="t-exp">Where I’ve worked</h2>
          <ol className="jobs">
            <li className="job" data-boat="3">
              <div className="job__head">
                <Image src={incomingExperience.logo} alt="" width={36} height={36} />
                <h3>
                  <a href={incomingExperience.url} target="_blank" rel="noopener noreferrer">
                    {incomingExperience.company}
                  </a>{" "}
                  <a className="job__yc" href={incomingExperience.yc.href} target="_blank" rel="noopener noreferrer">
                    {incomingExperience.yc.label}
                  </a>
                </h3>
                <p>{incomingExperience.period}</p>
              </div>
              <p className="job__proof">{incomingExperience.title}</p>
              <p className="job__proof">
                <b>Still sailing in.</b> Starts in January.
              </p>
            </li>
            {experiences.map((e, i) => (
              <li className="job" data-boat={i} key={e.company}>
                <details>
                  <summary>
                    <span className="job__head">
                      {e.logo ? (
                        <Image src={e.logo} alt="" width={36} height={36} />
                      ) : (
                        <span className="job__mark" aria-hidden="true">
                          GH
                        </span>
                      )}
                      <span className="job__name" role="heading" aria-level={3}>
                        {e.company}
                      </span>
                      <span className="job__when">{e.period}</span>
                    </span>
                    <span className="job__proof">{e.title}</span>
                    <span className="job__proof">
                      <b>{e.proof.value}</b> {e.proof.label}
                    </span>
                  </summary>
                  <div className="job__more">
                    <p>
                      {e.summary} {e.location}.
                    </p>
                    <ul>
                      {e.achievements.map((a) => (
                        <li key={a}>
                          <Rich text={a} />
                        </li>
                      ))}
                    </ul>
                    <p className="made">{e.stack.join(", ")}.</p>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="about" tabIndex={-1} className="stop" data-view="about" aria-labelledby="t-about">
        <div className="card">
          <div className="me">
            <Image className="me__pic" src="/headshot.webp" alt="Ritvik, smiling, in front of a garden pool" width={300} height={375} sizes="200px" />
            <div>
              <p className="card__place">The house</p>
              <h2 id="t-about">Hi, I’m Ritvik</h2>
            </div>
          </div>
          <p className="card__line">{about.statement}</p>
          <dl className="facts">
            {about.facts.map((f) => (
              <div key={f.term}>
                <dt>{f.term}</dt>
                <dd>
                  {f.detail}
                  {f.term === "Certified" ? <Image src="/certifications/aws-ccp-badge.png" alt="" width={44} height={44} /> : null}
                </dd>
              </div>
            ))}
          </dl>
          <p>
            {about.now.line}{" "}
            <a className="link" href={about.now.hello.href}>
              {about.now.hello.label}
            </a>
          </p>
          <p className="signs">{about.signs}</p>
          <details className="more">
            <summary>What I build with</summary>
            <dl className="kit">
              {skillCategories.map((c) => (
                <div key={c.title}>
                  <dt>{c.title}</dt>
                  <dd>{c.skills.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </section>

      <section id="contact" tabIndex={-1} className="stop stop--last" data-view="contact" aria-labelledby="t-contact">
        <div className="card">
          <p className="card__place">The lighthouse</p>
          <h2 id="t-contact">{contact.heading}</h2>
          <p className="card__line">{contact.line}</p>
          <div className="row">
            <a className="btn" href={`mailto:${site.email}`}>
              <span>Email me</span>
            </a>
            <CopyEmail email={site.email} />
          </div>
          <details className="more">
            <summary>Or write to me here</summary>
            <ContactForm endpoint={site.formEndpoint} />
          </details>
          <p className="ends">
            <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={site.github.href} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href={site.x.href} target="_blank" rel="noopener noreferrer">
              X
            </a>
            <a href={site.resume} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
          </p>
        </div>
      </section>

      <Rail stops={stops} />
    </>
  );
}
