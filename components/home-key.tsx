"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

/** The way back out: a visible button, and the Escape key. */
export function Home() {
  const router = useRouter();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]") && !document.fullscreenElement) router.push("/");
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [router]);
  return (
    <Link className="back" href="/">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
      The whole town
    </Link>
  );
}
