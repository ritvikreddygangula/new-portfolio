import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Scene } from "@/components/scene";
import { Sim } from "@/components/sim";
import { ForgeStage } from "@/components/stages/forge-stage";
import { TagAlongStage } from "@/components/stages/tagalong-stage";
import { VetoStage } from "@/components/stages/veto-stage";
import { YouTube } from "@/components/youtube";
import { projects, site } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} | ${site.name}`;
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "article", title, description: p.line, url: `/work/${slug}`, images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name}, software engineer` }] },
    twitter: { card: "summary_large_image", title, description: p.line, images: ["/og.png"] },
  };
}

const stages = { veto: VetoStage, tagalong: TagAlongStage, forge: ForgeStage } as const;

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const Stage = stages[slug as keyof typeof stages];
  // Three points carry the idea; anything past four waits behind a toggle.
  const cut = p.achievements.length > 4 ? 3 : 4;
  const first = p.achievements.slice(0, cut);
  const rest = p.achievements.slice(cut);
  const links = [
    { href: p.demo, label: "Try it live" },
    { href: p.github, label: "Read the code" },
    { href: p.video, label: "Watch on YouTube" },
  ].filter((l) => l.href);
  const head = (
    <>
      <h1 className="exhibit__name">{p.title}</h1>
      <p className="exhibit__line">{p.line}</p>
      <p className="case__links">
        {links.map((l, i) => (
          <a key={l.label} className={i ? "btn" : "btn btn--solid"} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
        ))}
      </p>
    </>
  );

  return (
    <article className="case">
      {Stage ? (
        <div className={`exhibit exhibit--${slug}`}><Stage>{head}</Stage></div>
      ) : (
        <header className="wrap case__head">
          <div>{head}</div>
          {p.clip ? null : <Scene name={p.scene} label={p.sceneAlt} />}
        </header>
      )}

      <div className="wrap case__body">
        <ul className="case__marks" aria-label="In short">
          {p.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <div className="case__text">
          {!p.short && <p className="case__lead">{p.description}</p>}
          <h2>How it works</h2>
          <ul className="detail">{first.map((a) => <li key={a}>{a}</li>)}</ul>
          {rest.length > 0 && (
            <details className="project-notes">
              <summary>More detail <i className="entry__plus" aria-hidden="true" /></summary>
              <ul className="detail">{rest.map((a) => <li key={a}>{a}</li>)}</ul>
            </details>
          )}
          <p className="stack">{p.technologies.join(", ")}. {p.date}.</p>
        </div>
      </div>

      {(p.youtube || p.clip) && (
        <figure className="wrap case__media">
          {p.youtube && <YouTube id={p.youtube.id} poster={p.youtube.poster} title={`${p.title} demo`} />}
          {p.clip && (
            <video controls playsInline preload="none" poster={p.clip.poster} width={960} height={540} aria-label={`${p.title} recorded demo`}>
              <source src={p.clip.src} type="video/mp4" />
              <a href={p.clip.src}>Download the {p.title} demo</a>
            </video>
          )}
          <figcaption>{p.title}, recorded running.</figcaption>
        </figure>
      )}

      {p.sim && <div className="wrap"><Sim /></div>}

      <nav className="wrap case__next" aria-label="Projects">
        {/* A long title has no room to stretch, so it is underlined instead. */}
        <Link className={`case__big ${next.title.length > 20 ? "draw" : "taut"}`} href={`/work/${next.slug}`}><span>Next project</span> {next.title}</Link>
        <Link className="link" href="/#projects">All work</Link>
      </nav>
    </article>
  );
}
