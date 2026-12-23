import type { Project } from "@/data/site";

const MARK =
  "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z";

function Way({ href, label, name, short, children }: { href: string; label: string; name: string; short?: boolean; children: React.ReactNode }) {
  return (
    <a
      className={short ? "code code--short" : "code"}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={short ? name : undefined}
    >
      {children}
      {short ? null : <span>{name}</span>}
    </a>
  );
}

/** Ways straight to the real thing, for anyone who would rather not step inside: the live site, if there is one, and the code. */
export function Doors({ p, short }: { p: Project; short?: boolean }) {
  return (
    <div className={short ? "ways ways--short" : "ways"}>
      {p.demo ? (
        <Way href={p.demo} label={`${p.title}, live site`} name="Live" short={short}>
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M8.500 7H17v8.500" />
          </svg>
        </Way>
      ) : null}
      {p.github ? (
        <Way href={p.github} label={`${p.title} on GitHub`} name="GitHub" short={short}>
          <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d={MARK} />
          </svg>
        </Way>
      ) : null}
    </div>
  );
}
