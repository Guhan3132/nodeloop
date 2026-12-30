"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/cn";
import { REPO_URL } from "@/lib/site";
import { displayName, railGroups, releaseLabel } from "./names";
import { TAG_STYLE, tagBase } from "./styles";

const tag = cn("ml-auto", tagBase);

/**
 * The Patterns rail: Available now, Upcoming (by category) and Planned, all from the registry.
 * Planned items have no page yet, so they are plain text. Below lg it is a top bar and the list folds behind a button.
 */
export function Rail() {
  const path = usePathname();
  const groups = railGroups();
  const version = releaseLabel();
  const [open, setOpen] = useState(false);
  const listId = useId();

  // Picking a pattern on a phone closes the list again.
  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) {
    setSeenPath(path);
    setOpen(false);
  }

  const item = (slug: string, name: string, status: "available" | "upcoming") => {
    const href = `/components/${slug}`;
    const current = path === href;
    return (
      <li key={slug}>
        <Link
          href={href}
          aria-current={current ? "page" : undefined}
          className={cn(
            "flex min-h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-[13.5px] pointer-coarse:min-h-11",
            current ? "bg-muted font-semibold text-foreground" : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
          )}
        >
          {name}{" "}
          <span className={cn(tag, TAG_STYLE[status])}>{status === "available" ? version : "Upcoming"}</span>
        </Link>
      </li>
    );
  };

  const currentName = [...groups.available, ...groups.upcoming.flatMap((g) => g.items)].find((p) => path === `/components/${p.slug}`);

  return (
    // lg up: pinned to the top of the window at full height with its own scroll. There is no site header on
    // these pages, so the offset is 0 (it used to be top-16 with 100dvh - 4rem, which left an empty band above).
    // Below lg: a sticky top bar; the menu opens under it and scrolls on its own.
    <aside className="sticky top-0 z-30 border-b border-border bg-background lg:h-dvh lg:overflow-y-auto lg:overscroll-contain lg:border-b-0 lg:border-r">
      <div className="flex min-h-14 items-center gap-3 px-4 sm:px-5 lg:min-h-0 lg:px-[18px] lg:pb-4 lg:pt-5">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-md text-[16px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <Logo size={24} />
          Nodeloop
        </Link>
        <span className="hidden rounded-md border border-border px-1.5 py-px font-mono text-[11px] text-muted-foreground min-[400px]:inline lg:ml-auto">{version}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="ml-auto flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium pointer-coarse:min-h-11 lg:hidden"
        >
          <span className="truncate">
            <span className="hidden text-muted-foreground sm:inline">Pattern: </span>
            {currentName ? displayName(currentName) : "Patterns"}
          </span>
          <ChevronDown size={16} aria-hidden className={cn("shrink-0", open && "rotate-180")} />
        </button>
      </div>

      <nav
        id={listId}
        aria-label="Patterns"
        className={cn(
          "max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-border px-[18px] pb-6 lg:block lg:max-h-none lg:overflow-visible lg:border-t-0 lg:pb-10",
          open ? "block" : "hidden",
        )}
      >
        <div className="hidden border-t border-dashed border-border lg:block" />

        <h2 className="mx-2.5 mb-1.5 mt-4 text-xs font-normal text-muted-foreground">Available now</h2>
        <ul>{groups.available.map((p) => item(p.slug, displayName(p), "available"))}</ul>

        <h2 className="mx-2.5 mb-1.5 mt-5 text-xs font-normal text-muted-foreground">
          Upcoming <span className="text-[11px]">· built, in preview</span>
        </h2>
        {groups.upcoming.map((g) => (
          <div key={g.category}>
            <h3 className="mx-2.5 mb-0.5 mt-2.5 text-[11.5px] font-normal text-muted-foreground">{g.category}</h3>
            <ul>{g.items.map((p) => item(p.slug, displayName(p), "upcoming"))}</ul>
          </div>
        ))}

        <h2 className="mx-2.5 mb-1.5 mt-5 text-xs font-normal text-muted-foreground">
          Planned <span className="text-[11px]">· on the roadmap</span>
        </h2>
        <ul>
          {groups.planned.map((p) => (
            <li key={p.title} className="flex min-h-[30px] items-center gap-1.5 px-2.5 text-[13.5px] text-muted-foreground">
              {p.title}{" "}
              <span className={cn(tag, TAG_STYLE.planned)}>Planned</span>
            </li>
          ))}
        </ul>

        <ul className="mt-6 border-t border-dashed border-border pt-3.5 text-[13.5px]">
          <li>
            <Link href="/get-started" className="flex min-h-[30px] items-center rounded-lg px-2.5 text-foreground/80 hover:bg-muted/60 hover:text-foreground pointer-coarse:min-h-11">
              Get started
            </Link>
          </li>
          <li>
            <Link href="/tokens" className="flex min-h-[30px] items-center rounded-lg px-2.5 text-foreground/80 hover:bg-muted/60 hover:text-foreground pointer-coarse:min-h-11">
              Foundations
            </Link>
          </li>
          <li>
            <a href={`${REPO_URL}/blob/main/CHANGELOG.md`} className="flex min-h-[30px] items-center rounded-lg px-2.5 text-foreground/80 hover:bg-muted/60 hover:text-foreground pointer-coarse:min-h-11">
              Changelog
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
