import { Fragment } from "react";
import { ProjectDisclosure } from "@/components/project-disclosure";
import { experiences, incomingExperience } from "@/data/site";

// A result wrapped in **double asterisks** is set in the strong ink.
function Emphasized({ text }: { text: string }) {
  return <>{text.split("**").map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}</>;
}

function Logo({ src }: { src?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" width={36} height={36} loading="lazy" decoding="async" /> : null;
}

export function ExperienceSection() {
  const next = incomingExperience;
  return (
    <section id="experience" className="wrap jobs" aria-labelledby="experience-title" tabIndex={-1}>
      <h2 id="experience-title" className="title">Experience</h2>
      <ol>
        <li className="job job--next">
          <p className="job__proof"><strong>Next</strong> January 2027</p>
          <div className="job__who">
            <h3><Logo src={next.logo} /><a className="link" href={next.url} target="_blank" rel="noopener noreferrer">{next.company}</a></h3>
            <p>
              {next.title}, <a className="link" href={next.yc.href} target="_blank" rel="noopener noreferrer">{next.yc.label}<span className="sr-only"> company profile on Y Combinator</span></a>
            </p>
          </div>
        </li>
        {experiences.map((job) => (
          <li key={job.company} className="job">
            <p className="job__proof"><strong>{job.proof.value}</strong> {job.proof.label}</p>
            <div className="job__who">
              <h3><Logo src={job.logo} />{job.url ? <a className="link" href={job.url} target="_blank" rel="noopener noreferrer">{job.company}</a> : job.company}</h3>
              <p>{job.title}. {job.period}</p>
              <ProjectDisclosure summary={<>What I did<span className="sr-only"> at {job.company}</span></>}>
                <p>{job.summary}</p>
                <ul className="detail">{job.achievements.map((a) => <li key={a}><Emphasized text={a} /></li>)}</ul>
                <p className="stack">{job.stack.join(", ")}</p>
              </ProjectDisclosure>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
