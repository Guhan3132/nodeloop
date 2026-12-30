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
 * The Storybook rail: Available now, Upcoming (by category) and Planned, all from the registry.
 * Planned items have no page yet, so they are plain text. Below lg it folds behind a button.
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
    <aside className="border-b border-border lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-5 py-4 lg:px-[18px] lg:pt-7">
        <Link href="/" className="flex items-center gap-2 text-[16px] font-semibold">
          <Logo size={24} />
          Nodeloop
        </Link>
        <span className="rounded-md border border-border px-1.5 py-px font-mono text-[11px] text-muted-foreground">{version}</span>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="mx-5 mb-3 flex min-h-11 w-[calc(100%-2.5rem)] items-center justify-between rounded-lg border border-border bg-card px-3 text-sm font-medium lg:hidden"
      >
        <span>
          <span className="text-muted-foreground">Pattern: </span>
          {currentName ? displayName(currentName) : "Choose"}
        </span>
        <ChevronDown size={16} aria-hidden className={cn(open && "rotate-180")} />
      </button>

      <nav id={listId} aria-label="Patterns" className={cn("px-[18px] pb-6 lg:block lg:pb-24", open ? "block" : "hidden")}>
        <div className="border-t border-dashed border-border" />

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
