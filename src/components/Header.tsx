import Link from "next/link";
import { Logo } from "@/components/Logo";
import { AnnouncementGate, MobileMenu, NavAnchor, type NavLink } from "@/components/landing/HeaderParts";
import { ALL_PATTERNS_HREF, CHANGELOG_HREF, lead, STORYBOOK_HREF, upcomingPatterns } from "@/components/landing/content";
import { btnSm, dark, focusRing, outline } from "@/components/landing/ui";
import { LATEST_RELEASE } from "@/registry";
import { REPO_URL } from "@/lib/site";

const links: NavLink[] = [
  { href: STORYBOOK_HREF, label: "Storybook" },
  { href: ALL_PATTERNS_HREF, label: "All patterns" },
  { href: "/tokens", label: "Foundations" },
  { href: CHANGELOG_HREF, label: "Changelog", external: true },
];

const actions: NavLink[] = [
  { href: REPO_URL, label: "GitHub", external: true },
  { href: STORYBOOK_HREF, label: "Open Storybook →" },
];

/**
 * Site header: logo, four links, GitHub and Open Storybook. The site is light only, so there is no theme switch.
 * On the home page a dark announcement bar sits above it (it scrolls away; the header stays).
 */
export function Header() {
  const upcoming = upcomingPatterns.length;

  return (
    <>
      <AnnouncementGate>
        <div className="bg-foreground text-background">
          <p className="mx-auto flex min-h-[38px] max-w-[1120px] flex-wrap items-center justify-center gap-x-2.5 px-4 py-1.5 text-center text-[13px]">
            <span className="hidden sm:inline">
              Nodeloop {LATEST_RELEASE}: <b className="font-semibold">{lead.label}</b> is ready to install. {upcoming} more patterns are on the way.
            </span>
            <span className="sm:hidden">
              {lead.label} is ready · {upcoming} more on the way
            </span>
            <Link href="/#patterns" className={`rounded underline underline-offset-4 hover:no-underline ${focusRing} focus-visible:outline-background`}>
              See the roadmap
            </Link>
          </p>
        </div>
      </AnnouncementGate>
      <header className="sticky top-0 z-30 h-16 border-b border-border/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="relative mx-auto flex h-16 max-w-[1120px] items-center gap-7 px-4 sm:px-6">
          <Link href="/" className={`flex shrink-0 items-center gap-2 rounded-md text-[17px] font-semibold tracking-[-0.01em] ${focusRing}`}>
            <Logo size={26} />
            Nodeloop
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavAnchor key={l.href} link={l} className={`rounded-lg px-2.5 py-1.5 text-sm text-foreground/80 hover:bg-foreground/5 hover:text-foreground ${focusRing}`} />
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 sm:flex">
              <a href={REPO_URL} className={`${btnSm} ${outline}`}>
                GitHub
              </a>
              <Link href={STORYBOOK_HREF} className={`${btnSm} ${dark}`}>
                Open Storybook <span aria-hidden>→</span>
              </Link>
            </div>
            <MobileMenu links={links} actions={actions} />
          </div>
        </div>
      </header>
    </>
  );
}
