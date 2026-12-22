"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { initMotion } from "@/lib/motion";

/** Mounted last in the layout so every page section exists before motion starts. */
export function Motion() {
  const path = usePathname();
  const router = useRouter();
  const covered = useRef(false);

  // Between pages, a belt is drawn across the screen and pulled out the other side.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /\.\w+$/.test(url.pathname)) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      if (covered.current) return;
      covered.current = true;
      router.prefetch(url.pathname);
      gsap.fromTo(".wipe", { visibility: "visible", scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.42, ease: "power3.inOut", onComplete: () => router.push(url.pathname + url.hash) });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  useEffect(() => {
    const stop = initMotion();
    if (covered.current) {
      covered.current = false;
      const target = location.hash ? document.querySelector(location.hash) : null;
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
      gsap.to(".wipe", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.5, delay: 0.06, ease: "power3.inOut", onComplete: () => gsap.set(".wipe", { visibility: "hidden" }) });
    }
    return stop;
  }, [path]);

  return null;
}
