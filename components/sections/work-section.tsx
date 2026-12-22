import Link from "next/link";
import { ForgeStage } from "@/components/stages/forge-stage";
import { TagAlongStage } from "@/components/stages/tagalong-stage";
import { VetoStage } from "@/components/stages/veto-stage";
import { featured, projects, type Project } from "@/data/site";

const stages = { veto: VetoStage, tagalong: TagAlongStage, forge: ForgeStage } as const;

function Exhibit({ project }: { project: Project }) {
  const Stage = stages[project.slug as keyof typeof stages];
  return (
    <article className={`exhibit exhibit--${project.slug}`} aria-labelledby={`${project.slug}-title`}>
      <Stage>
        <h3 id={`${project.slug}-title`} className="exhibit__name">
          <Link className="taut" href={`/work/${project.slug}`}>{project.title}</Link>
        </h3>
        <p className="exhibit__line">{project.line}</p>
        {project.proof && (
          <p className="exhibit__proof">
            <strong>{project.proof.value}</strong> {project.proof.label}
          </p>
        )}
        <Link className="link exhibit__more" href={`/work/${project.slug}`}>
          How it works<span className="sr-only">: {project.title}</span>
        </Link>
      </Stage>
    </article>
  );
}

export function WorkSection() {
  const rest = projects.filter((p) => !featured.includes(p.slug));
  return (
    <section id="projects" className="work" aria-labelledby="projects-title" tabIndex={-1}>
      <h2 id="projects-title" className="sr-only">Work</h2>
      {featured.map((slug) => (
        <Exhibit key={slug} project={projects.find((p) => p.slug === slug)!} />
      ))}
      <div className="wrap more">
        <h3 className="more__title">Also built</h3>
        <ul>
          {rest.map((p) => (
            <li key={p.slug}>
              <Link className="more__row" href={`/work/${p.slug}`}>
                <span className="more__name">{p.title}</span>
                <span className="more__line">{p.line}</span>
                <span className="more__year">{p.date.split(" ")[1]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
