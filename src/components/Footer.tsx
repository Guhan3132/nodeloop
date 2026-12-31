"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { CHANGELOG_HREF, INSTALL_COMMAND, PATTERNS_HREF } from "@/components/landing/content";
import { btnSm, dark, focusRing } from "@/components/landing/ui";
import { REPO_URL } from "@/lib/site";

type FooterLink = { href: string; label: string; external?: boolean };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { href: PATTERNS_HREF, label: "Patterns" },
      { href: "/tokens", label: "Foundations" },
      { href: CHANGELOG_HREF, label: "Changelog", external: true },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: `${PATTERNS_HREF}#sb-guidance`, label: "Guidance" },
      { href: "/#patterns", label: "Roadmap" },
      { href: REPO_URL, label: "GitHub", external: true },
      { href: `${REPO_URL}/blob/main/CONTRIBUTING.md`, label: "Contributing", external: true },
      { href: `${REPO_URL}/security/advisories/new`, label: "Report a vulnerability", external: true },
    ],
  },
];

const linkClass = `-mx-1 inline-flex min-h-11 items-center rounded px-1 text-[13.5px] text-[#3a3a40] hover:text-foreground sm:min-h-7 ${focusRing}`;

/** Site footer, as on canvas board 13: brand, two link columns and release notes, then a fine print row. Hidden on the playground. */
export function Footer() {
  const pathname = usePathname();
  if (pathname === "/playground") return null;

  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 pb-10 pt-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-[1.3fr_1fr_1fr_1.6fr] lg:px-14">
        <div>
          <p className="flex items-center gap-2.5 text-base font-semibold tracking-[-0.01em]">
            <Logo size={24} className="shrink-0" />
            <span aria-hidden>Nodeloop</span>
          </p>
          <p className="mt-3 max-w-[240px] text-[13.5px] leading-[1.55] text-muted-foreground">UI patterns for agents that ask before they act.</p>
        </div>

        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-1.5 text-xs font-semibold">{c.title}</h2>
            <ul className="flex flex-col sm:gap-1">
              {c.links.map((l) => (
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
        ))}

        <div>
          <h2 className="text-xs font-semibold">Get release notes</h2>
          <p className="mt-1.5 text-[13px] leading-normal text-muted-foreground">Hear when a new pattern ships. Watch releases on GitHub or follow the feed.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={`${REPO_URL}/releases`} className={`${btnSm} ${dark} sm:h-10 sm:px-4 sm:text-sm`}>
              Watch releases
            </a>
            <a href={`${REPO_URL}/releases.atom`} className={`${btnSm} border-border bg-background text-foreground hover:bg-foreground/5 sm:h-10 sm:px-4 sm:text-sm`}>
              RSS feed
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-dashed border-border">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-2 px-5 py-4 text-[12.5px] text-muted-foreground sm:px-10 md:flex-row md:items-center md:justify-between lg:px-14">
          <span>© 2026 Nodeloop · MIT licence · No cookies, anonymous page views only</span>
          <code className="hidden select-all truncate font-mono text-xs md:block md:max-w-[50%]">{INSTALL_COMMAND}</code>
        </div>
      </div>
    </footer>
  );
}
