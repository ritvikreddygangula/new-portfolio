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
  const timer = useRef(0);

  const uncover = () => {
    covered.current = false;
    window.clearTimeout(timer.current);
    gsap.killTweensOf(".wipe");
    gsap.to(".wipe", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.5, delay: 0.06, ease: "power3.inOut", onComplete: () => gsap.set(".wipe", { visibility: "hidden" }) });
  };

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
      timer.current = window.setTimeout(uncover, 8000);
    };
    // The next page may never arrive: Back pressed mid-way, the network gone, or this page
    // brought back from the browser's cache. The belt must not stay over the screen.
    const onLeave = () => covered.current && uncover();
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onLeave);
    window.addEventListener("pageshow", onLeave);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onLeave);
      window.removeEventListener("pageshow", onLeave);
      window.clearTimeout(timer.current);
    };
  }, [router]);

  useEffect(() => {
    const stop = initMotion();
    if (covered.current) {
      const target = location.hash ? document.querySelector(location.hash) : null;
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
      uncover();
    }
    return stop;
  }, [path]);

  return null;
}
