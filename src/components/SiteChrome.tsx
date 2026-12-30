"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The site header and footer, left out of the Storybook (`/components/...`), which has its own rail and logo.
 * Without this the Storybook showed two logos and the header's buttons ran off narrow screens.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "";
  if (path === "/components" || path.startsWith("/components/")) return null;
  return <>{children}</>;
}
