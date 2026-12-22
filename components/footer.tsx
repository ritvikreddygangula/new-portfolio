import { KnotFoot } from "@/components/stages/knot-stage";
import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="foot">
      <KnotFoot />
      <div className="wrap foot__row">
        <p>&copy; 2026 {site.name}</p>
        <nav aria-label="Elsewhere">
          <a className="draw" href={site.github.href} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="draw" href={site.linkedin.href} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="draw" href={site.x.href} target="_blank" rel="noopener noreferrer">X (Twitter)</a>
          <a className="draw" href={site.resume} target="_blank" rel="noopener noreferrer">Résumé</a>
        </nav>
      </div>
    </footer>
  );
}
