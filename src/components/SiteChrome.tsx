"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The site header and footer, left out of the Patterns pages (`/components/...`), which have their own rail and logo.
 * Without this the Patterns pages showed two logos and the header's buttons ran off narrow screens.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "";
  if (path === "/components" || path.startsWith("/components/")) return null;
  return <>{children}</>;
}
