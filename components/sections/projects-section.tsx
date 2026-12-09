import { Entry } from "@/components/entry";
import { ProjectDisclosure } from "@/components/project-disclosure";
import { Scene } from "@/components/scene";
import { SectionHead } from "@/components/section-head";
import { Sim } from "@/components/sim";
import { VetoDemo } from "@/components/veto-demo";
import { YouTube } from "@/components/youtube";
import { projects, type Project } from "@/data/site";

const featuredNames = ["Veto", "TagAlong", "Forge"];

function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { href: project.github, label: "View code" },
    { href: project.video, label: "Watch the demo" },
    { href: project.demo, label: "Live demo" },
  ];
  return (
    <p className="entry__links project-feature__links">
      {links.filter((link) => link.href).map((link) => (
        <a key={link.label} className="link link--ext" href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label}<span className="sr-only"> for {project.title}</span><span aria-hidden="true">↗</span>
        </a>
      ))}
    </p>
  );
}

function ProjectMedia({ project }: { project: Project }) {
  if (project.youtube) {
    return <YouTube id={project.youtube.id} poster={project.youtube.poster} title={`${project.title} demo`} />;
  }
  if (project.clip) {
    return (
      <video controls playsInline preload="none" poster={project.clip.poster} width={960} height={540} aria-label={`${project.title} recorded demo`}>
        <source src={project.clip.src} type="video/mp4" />
        Your browser does not support this video. <a href={project.clip.src}>Download the {project.title} demo</a>.
      </video>
    );
  }
  return null;
}

function ProjectNotes({ project }: { project: Project }) {
  return (
    <ProjectDisclosure summary={`How ${project.title} works`}>
      <ul className="detail">{project.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>
      <p className="stack">{project.technologies.join(" / ")}</p>
      {project.sim && <Sim />}
    </ProjectDisclosure>
  );
}

export function ProjectsSection() {
  const veto = projects.find((project) => project.title === "Veto")!;
  const selected = featuredNames.slice(1).map((name) => projects.find((project) => project.title === name)!);
  const archive = projects.filter((project) => !featuredNames.includes(project.title));

  return (
    <section id="projects" className="section projects selected-work" aria-labelledby="projects-title" tabIndex={-1}>
      <SectionHead id="projects" title="A few things I’ve built." meta="Three projects. Three different problems." />

      <article className="project-feature project-feature--veto" aria-labelledby="veto-title">
        <div className="project-feature__intro">
          <div className="project-feature__copy">
            <h3 id="veto-title" className="project-feature__title">Veto<span>.</span></h3>
            <p className="project-feature__hook">Before an agent acts.</p>
            <p className="project-feature__description">{veto.description}</p>
            <p className="project-feature__date">{veto.date}</p>
            <ProjectLinks project={veto} />
          </div>
          <div className="project-feature__interactive"><VetoDemo /></div>
        </div>
        <ul className="project-feature__marks">{veto.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
        <ProjectNotes project={veto} />
      </article>

      {selected.map((project) => (
        <article key={project.title} className={`project-feature project-feature--${project.title.toLowerCase()}`} aria-labelledby={`${project.title.toLowerCase()}-title`}>
          <div className="project-feature__intro">
            <div className="project-feature__copy">
              <h3 id={`${project.title.toLowerCase()}-title`} className="project-feature__title">{project.title}<span>.</span></h3>
              <p className="project-feature__hook">{project.title === "TagAlong" ? "Hear what “this” means." : "A leader fails. The work goes on."}</p>
              <p className="project-feature__description">{project.description}</p>
              <p className="project-feature__date">{project.date}</p>
              <ul className="project-feature__marks">{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
              <ProjectLinks project={project} />
            </div>
            <figure className="project-feature__media">
              <ProjectMedia project={project} />
              <figcaption>{project.title === "TagAlong" ? "See the classroom experience. Built at HackPrinceton." : "Watch the orchestrator at work. Go, Raft, and gRPC."}</figcaption>
            </figure>
          </div>
          <ProjectNotes project={project} />
        </article>
      ))}

      <ProjectDisclosure className="project-archive" summary={<>There’s more in the workshop. <span className="project-archive__count">{archive.length} more projects</span></>}>
        <ol className="entries">
          {archive.map((project) => (
            <Entry
              key={project.title}
              id={`project-${projects.indexOf(project)}`}
              reveal={false}
              title={project.title}
              summary={project.description}
              marks={project.highlights}
              aside={<><Scene name={project.scene} label={project.sceneAlt} /><p className="entry__when"><span>{project.date}</span></p></>}
              links={<ProjectLinks project={project} />}
            >
              <ul className="detail">{project.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>
              <p className="stack">{project.technologies.join(" / ")}</p>
              {(project.youtube || project.clip) && <figure className="clip"><ProjectMedia project={project} /><figcaption>A recorded demo of {project.title}.</figcaption></figure>}
            </Entry>
          ))}
        </ol>
      </ProjectDisclosure>
    </section>
  );
}
