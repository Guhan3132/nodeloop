"use client";

import { useEffect } from "react";

/*
 * Fades and lifts each `[data-reveal]` element into place the first time it scrolls into view, one after another.
 * The server HTML never hides anything: the starting state is set here, after hydration, and only on elements
 * that are still below the fold. With reduced motion, nothing is hidden at all.
 */

const STAGGER = 70;
const MAX_STAGGERED = 8;
const DURATION = 500;

export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const below = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top > window.innerHeight;
    });
    if (below.length === 0) return;

    const waiting = new Set(below);
    for (const el of below) {
      el.style.opacity = "0";
      el.style.translate = "0 12px";
    }

    const reveal = (batch: HTMLElement[]) => {
      batch
        .filter((el) => waiting.delete(el))
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left)
        .forEach((el, i) => {
          const delay = Math.min(i, MAX_STAGGERED) * STAGGER;
          io.unobserve(el);
          el.style.transition = `opacity ${DURATION}ms ease-out ${delay}ms, translate ${DURATION}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
          el.style.opacity = "";
          el.style.translate = "";
          // Clear the delay afterwards so it never slows hover styles.
          setTimeout(() => (el.style.transition = ""), DURATION + delay + 50);
        });
    };

    const io = new IntersectionObserver((entries) => reveal(entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)), {
      rootMargin: "0px 0px -6% 0px",
    });
    below.forEach((el) => io.observe(el));

    // A jump (End key, #patterns) can pass elements without them ever intersecting: show anything above the fold.
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => reveal([...waiting].filter((el) => el.getBoundingClientRect().top < window.innerHeight)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      for (const el of below) {
        el.style.opacity = "";
        el.style.translate = "";
        el.style.transition = "";
      }
    };
  }, []);

  return null;
}
