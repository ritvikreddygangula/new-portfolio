// Site motion on one clock: Lenis is driven by GSAP's ticker and ScrollTrigger reads Lenis.
// Reduced motion keeps native scroll and skips the pull; content is never hidden, with or without it.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const html = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lenis: Lenis | null = null;
  const raf = (time: number) => lenis?.raf(time * 1000);
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, touchMultiplier: 1.2 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  }

  // In-page links glide to their section and move focus there.
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.("a[href*='#']") as HTMLAnchorElement | null;
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    const target = document.querySelector<HTMLElement>(url.hash);
    if (!target) return;
    e.preventDefault();
    history.pushState(null, "", url.hash);
    const top = url.hash === "#top";
    if (lenis) lenis.scrollTo(top ? 0 : target, { offset: top ? 0 : -8, duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else if (top) window.scrollTo(0, 0);
    else target.scrollIntoView();
    target.focus({ preventScroll: true });
  };
  document.addEventListener("click", onClick);

  let refreshTimer = 0;
  const onLayout = () => {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 60);
  };
  window.addEventListener("layout", onLayout);
  document.fonts?.ready.then(onLayout);

  const ctx = gsap.context(() => {
    const sections = gsap.utils.toArray<HTMLElement>("main section[id]");

    // The header steps aside on the way down and returns on the way up, on a solid bar in
    // the colour of whatever is under it, so it never prints over text.
    const hero = document.querySelector<HTMLElement>(".hero");
    const clear = () => (hero ? hero.offsetHeight - innerHeight : 24);
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        html.classList.toggle("is-away", self.scroll() > 160 && self.direction > 0);
        html.classList.toggle("is-solid", self.scroll() > clear());
      },
    });
    gsap.utils.toArray<HTMLElement>(".exhibit--veto, .exhibit--forge").forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: "top 40px", end: "bottom 40px", onToggle: (self) => {
        html.classList.toggle("on-field", self.isActive);
        html.style.setProperty("--bar", self.isActive ? getComputedStyle(el).backgroundColor : "var(--ground)");
      } });
    });

    sections.forEach((section) => {
      const links = document.querySelectorAll(`[data-nav="${section.id}"]`);
      ScrollTrigger.create({
        trigger: section,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => links.forEach((a) => (self.isActive ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))),
      });
    });

    if (reduced) return;

    // Type arrives slack and is pulled taut.
    gsap.utils.toArray<HTMLElement>(".exhibit__name, .title, .about blockquote").forEach((el) => {
      gsap.fromTo(el, { "--pull": 0 }, { "--pull": 1, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 45%", scrub: 0.4 } });
    });
  });

  return () => {
    ctx.revert();
    html.classList.remove("on-field", "is-away", "is-solid");
    html.style.removeProperty("--bar");
    document.querySelectorAll("[data-nav]").forEach((a) => a.removeAttribute("aria-current"));
    document.removeEventListener("click", onClick);
    window.removeEventListener("layout", onLayout);
    gsap.ticker.remove(raf);
    lenis?.destroy();
  };
}
