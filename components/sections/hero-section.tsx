import Image from "next/image";
import { site } from "@/data/site";

export function HeroSection() {
  return (
    <section id="top" className="editorial-hero" tabIndex={-1} aria-labelledby="hero-title">
      <div className="editorial-hero__in">
        <div className="editorial-hero__copy">
          <h1 id="hero-title" className="editorial-hero__title">
            <span>A little<br />discipline.</span>
            <em>A lot of build.</em>
          </h1>
          <p className="editorial-hero__intro">
            I’m <strong>{site.name}.</strong> I build backend systems that hold up, and AI agents that help people.
          </p>
          <div className="hero__actions">
            <a className="btn btn--solid" href="/#projects">Explore my work <span aria-hidden="true">↓</span></a>
            <a className="editorial-hero__contact link" href="/#contact">Let’s talk <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <figure className="editorial-hero__portrait">
          <div className="editorial-hero__photo">
            <Image src="/headshot.webp" alt="Ritvik outdoors, surrounded by trees" width={1200} height={1500} priority sizes="(min-width: 900px) 430px, (min-width: 600px) 45vw, 85vw" />
          </div>
          <figcaption><span>Engineer. Black belt.<br /><em>Always practicing.</em></span><span className="editorial-hero__stamp" aria-hidden="true">R.</span></figcaption>
        </figure>
        <div className="editorial-hero__foot">
          <p>Computer science at Arizona State<span>Graduating May 2027</span></p>
          <a href="/#experience" className="editorial-hero__proof"><Image src="/logos/gcm-grosvenor.png" alt="" width={35} height={35} /><span>Previously at GCM Grosvenor<strong>560+ team hours saved per quarter</strong></span><span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
  );
}
