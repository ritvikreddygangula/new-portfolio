"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { town } from "@/lib/town/store";

/** The way back out: a visible button, and the Escape key. */
export function Home() {
  const router = useRouter();
  useEffect(() => {
    const leave = () => {
      town.goBack();
      router.push("/", { scroll: false });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]") && !document.fullscreenElement) leave();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [router]);
  return (
    <Link className="back" href="/" scroll={false} onClick={() => town.goBack()}>
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
      Back to the islands
    </Link>
  );
}
