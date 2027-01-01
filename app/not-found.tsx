import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Lost at sea", description: "There is nothing at this address. The islands are one step back." };

export default function NotFound() {
  return (
    <div className="visit">
      <div className="card card--page">
        <p className="card__place">404</p>
        <h1>Lost at sea</h1>
        <p className="card__line">There is nothing at this address, but you can see the town from here.</p>
        <Link className="btn" href="/">
          <span>Back to shore</span>
        </Link>
      </div>
    </div>
  );
}
