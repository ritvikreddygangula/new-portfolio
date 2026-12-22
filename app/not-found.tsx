import { KnotUndone } from "@/components/stages/knot-stage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404, nothing here",
  description: "Nothing on this site matches that address. Head back to the portfolio of Ritvik Reddy Gangula.",
};

export default function NotFound() {
  return (
    <section className="lost" aria-labelledby="lost-title">
      <KnotUndone />
      <div className="wrap lost__text">
        <h1 id="lost-title" className="title title--big">This one came undone.</h1>
        <p>There is no page at this address.</p>
        <a className="btn btn--solid" href="/">Back to the start</a>
      </div>
    </section>
  );
}
