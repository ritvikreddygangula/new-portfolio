import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "@/components/home-key";
import { Play } from "@/components/play";
import { YouTube } from "@/components/youtube";
import { featured, projects } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const card = { title: p.title, description: p.description, images: ["/og.png"] };
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { ...card, url: `/work/${slug}` },
    twitter: { ...card, card: "summary_large_image" },
  };
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const at = projects.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const p = projects[at];
  const next = projects[(at + 1) % projects.length];
  const [lead, rest] = [p.achievements.slice(0, 3), p.achievements.slice(3)];

  return (
    <div className="visit">
      <article className="card card--page">
        <Home />
        <p className="card__place">{p.place}</p>
        <h1>{p.title}</h1>
        <p className="card__line">{p.line}</p>
        {featured.includes(p.slug) ? <Play slug={p.slug} /> : <p className="card__scene">{p.scene}</p>}
        {p.proof ? (
          <p className="proof proof--big">
            <b>{p.proof.value}</b> {p.proof.label}
          </p>
        ) : null}
        <div className="row">
          {p.demo ? (
            <a className="btn" href={p.demo} target="_blank" rel="noopener noreferrer">
              <span>Try it live</span>
            </a>
          ) : null}
          {p.github ? (
            <a className={p.demo ? "btn btn--soft" : "btn"} href={p.github} target="_blank" rel="noopener noreferrer">
              <span>Read the code</span>
            </a>
          ) : null}
        </div>
        {p.youtube ? <YouTube id={p.youtube.id} poster={p.youtube.poster} title={`${p.title} demo`} /> : null}
        {p.clip ? (
          <video
            className="clip"
            src={p.clip.src}
            poster={p.clip.poster}
            controls
            muted
            playsInline
            preload="none"
            aria-label={`${p.title} recorded demo`}
          />
        ) : null}
        <h2>How it works</h2>
        <ul className="points">
          {lead.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        {rest.length ? (
          <details className="more">
            <summary>More detail</summary>
            <ul className="points">
              {rest.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </details>
        ) : null}
        <p className="made">
          {p.technologies.join(", ")}. {p.date}.
        </p>
        <Link className="onward" href={`/work/${next.slug}`}>
          <Image src={`/town/day/${next.slug}-thumb.webp`} alt="" width={420} height={247} sizes="180px" />
          <span>
            Next door
            <b>{next.title}</b>
          </span>
        </Link>
      </article>
    </div>
  );
}
