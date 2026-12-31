"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the site is in dark mode right now, following the class on <html>. False on the server.
 * The site is light only, so this is false in practice. Kept because DemoFrame starts its
 * previews from it, and each preview still has its own light/dark switch.
 */
export function useSiteDark() {
  return useSyncExternalStore(
    (notify) => {
      const o = new MutationObserver(notify);
      o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => o.disconnect();
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

/**
 * The site-wide light/dark button, retired: the site is always light now. It renders nothing, so
 * pages that still import it keep working until the button is taken out of the header.
 */
export function ThemeToggle() {
  return null;
}
