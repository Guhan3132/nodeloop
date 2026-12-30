import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { REPO_URL } from "@/lib/site";

const links = [
  { href: "/#patterns", label: "Patterns" },
  { href: "/playground", label: "Playground" },
  { href: "/tokens", label: "Theming" },
  { href: `${REPO_URL}/blob/main/CHANGELOG.md`, label: "Changelog", external: true },
];

/** Minimal bar: logo on the left, links in the middle, GitHub and Get started on the right. */
export function Header() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/60 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-6 px-5 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex w-fit shrink-0 items-center gap-2 whitespace-nowrap text-[16px] font-semibold tracking-tight">
          <Logo size={24} />
          Nodeloop
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-[15px] text-foreground/75 md:flex">
          {links.map((l) =>
            l.external ? (
              <a key={l.href} href={l.href} className="rounded-full px-3 py-1.5 hover:bg-foreground/5 hover:text-foreground">
                {l.label}
              </a>
            ) : (
              <Link key={l.href} href={l.href} className="rounded-full px-3 py-1.5 hover:bg-foreground/5 hover:text-foreground">
                {l.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex items-center justify-end gap-2">
          <Link href="/#patterns" className="inline-flex h-9 items-center rounded-full px-3 text-sm text-foreground/75 hover:bg-foreground/5 md:hidden pointer-coarse:h-11">
            Patterns
          </Link>
          <ThemeToggle />
          <a
            href={REPO_URL}
            className="hidden h-9 items-center rounded-full border border-border bg-background px-4 text-sm font-medium hover:bg-foreground/5 sm:inline-flex pointer-coarse:h-11"
          >
            GitHub
          </a>
          <Link
            href="/get-started"
            className="inline-flex h-9 items-center whitespace-nowrap rounded-full bg-foreground px-4 text-sm font-medium text-background hover:bg-foreground/85 pointer-coarse:h-11"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
