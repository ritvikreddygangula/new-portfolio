"use client";

import type { ReactNode } from "react";

/** Native disclosure whose height changes are also visible to scroll-linked motion. */
export function ProjectDisclosure({
  summary,
  className = "project-notes",
  children,
}: {
  summary: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details className={className} onToggle={() => window.dispatchEvent(new Event("layout"))}>
      <summary>
        <span>{summary}</span>
        <span className="entry__plus" aria-hidden="true" />
      </summary>
      <div className={`${className}__body`}>{children}</div>
    </details>
  );
}
