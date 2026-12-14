import { Fragment } from "react";
import { Entry } from "@/components/entry";
import { SectionHead } from "@/components/section-head";
import { experiences, incomingExperience } from "@/data/site";
import styles from "./experience-section.module.css";

// A result wrapped in **double asterisks** is set in the strong ink.
function Emphasized({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

export function ExperienceSection() {
  return (
    <section id="experience" className={`section ${styles.experience}`} aria-labelledby="experience-title" tabIndex={-1}>
      <div className={styles.panel}>
        <SectionHead id="experience" title="Experience" meta={`${experiences.length} roles · incoming ${incomingExperience.period}`} />

        <ol className={`entries ${styles.timeline}`}>
          <li className="entry">
            <div className="entry__aside">
              <p className="entry__when">
                <span>From <time dateTime={incomingExperience.startDate}>{incomingExperience.period}</time></span>
              </p>
            </div>
            <div className="entry__main">
              <h3 className="entry__title">
                <span className="entry__name">
                  <img className="entry__logo" src={incomingExperience.logo} alt="" width={36} height={36} loading="lazy" decoding="async" />
                  <span>
                    {incomingExperience.company}{" "}
                    (<a className="link" href={incomingExperience.yc.href} target="_blank" rel="noopener noreferrer" aria-label="Clipboard on Y Combinator (YC 17)">{incomingExperience.yc.label}</a>)
                  </span>
                </span>
              </h3>
              <p className="entry__role">
                {incomingExperience.title}
                <a className="link link--ext entry__site" href={incomingExperience.url} target="_blank" rel="noopener noreferrer">
                  clipboard.com<span className="sr-only">, website of {incomingExperience.company}</span><span aria-hidden="true">↗</span>
                </a>
              </p>
            </div>
          </li>
          {experiences.map((exp, index) => (
            <Entry
              key={exp.company}
              id={`exp-${index}`}
              title={exp.company}
              role={exp.title}
              logo={exp.logo}
              site={exp.url ? { href: exp.url, label: new URL(exp.url).hostname.replace(/^www\./, "") } : undefined}
              summary={exp.summary}
              marks={exp.highlights}
              aside={
                <p className="entry__when">
                  <span>{exp.period}</span>
                  <span>{exp.location}</span>
                </p>
              }
            >
              <ul className="detail">
                {exp.achievements.map((a) => (
                  <li key={a}>
                    <Emphasized text={a} />
                  </li>
                ))}
              </ul>
              <p className="stack">{exp.stack.join(" / ")}</p>
            </Entry>
          ))}
        </ol>
      </div>
    </section>
  );
}
