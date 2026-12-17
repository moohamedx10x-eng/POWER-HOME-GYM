"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const OFFSET = -76;

/**
 * Lenis smooth scrolling (disabled for reduced-motion users).
 * Header talks to it through custom events: "phg:scroll-lock" (drawer open) and "phg:scroll-to".
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    let raf = 0;

    if (!reduce) {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        anchors: { offset: OFFSET },
      });
      const loop = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const lock = (e: Event) => {
      if (!lenis) return;
      if ((e as CustomEvent<boolean>).detail) lenis.stop();
      else lenis.start();
    };
    const scrollTo = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const el = document.getElementById(id);
      if (!el) return;
      history.replaceState(null, "", `#${id}`);
      if (lenis) lenis.scrollTo(el, { offset: OFFSET, force: true });
      else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + OFFSET });
    };
    window.addEventListener("phg:scroll-lock", lock);
    window.addEventListener("phg:scroll-to", scrollTo);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("phg:scroll-lock", lock);
      window.removeEventListener("phg:scroll-to", scrollTo);
      lenis?.destroy();
    };
  }, []);
  return null;
}
