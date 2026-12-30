"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ALL_PATTERNS_HREF, CHANGELOG_HREF, STORYBOOK_HREF } from "@/components/landing/content";
import { focusRing } from "@/components/landing/ui";
import { REPO_URL } from "@/lib/site";

const links = [
  { href: STORYBOOK_HREF, label: "Storybook" },
  { href: ALL_PATTERNS_HREF, label: "Patterns" },
  { href: "/tokens", label: "Foundations" },
  { href: "/about", label: "About" },
  { href: CHANGELOG_HREF, label: "Changelog", external: true },
  { href: REPO_URL, label: "GitHub", external: true },
  { href: `${REPO_URL}/blob/main/CONTRIBUTING.md`, label: "Contributing", external: true },
  { href: `${REPO_URL}/security/advisories/new`, label: "Report a vulnerability", external: true },
];

const linkClass = `-mx-1 inline-flex min-h-11 items-center rounded px-1 text-[13px] text-muted-foreground hover:text-foreground sm:min-h-8 ${focusRing}`;

/** Site footer: one quiet row. Hidden on the playground, which fills the screen like a chat app. */
export function Footer() {
  const pathname = usePathname();
  if (pathname === "/playground") return null;

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-5 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
          <Link href="/" className={`flex items-center gap-2 rounded font-semibold text-foreground ${focusRing}`}>
            <Logo size={20} mono />
            Nodeloop
          </Link>
          <span>© 2026 · MIT · No cookies, anonymous page views only</span>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-4">
            {links.map((l) => (
              <li key={l.label}>
                {l.external ? (
                  <a href={l.href} className={linkClass}>
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
