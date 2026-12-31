import { LATEST_RELEASE, available, categories, isAvailable, patterns, planned, type Category, type Pattern } from "@/registry";

/** Shorter names for the Patterns rail and page titles. The registry titles stay as they are for search and the CLI. */
const shortNames: Record<string, string> = {
  "approval-step": "Approval",
  "tool-timeline": "Tool timeline",
};

export const displayName = (p: Pick<Pattern, "slug" | "title">) => shortNames[p.slug] ?? p.title;

/** The release label: "0.9.0" reads as "v0.9", "1.0.0" as "v1.0". */
export const releaseLabel = (version: string = LATEST_RELEASE) => `v${version.split(".").slice(0, 2).join(".")}`;

export type RailGroups = {
  available: Pattern[];
  upcoming: { category: Category; items: Pattern[] }[];
  planned: { title: string; category: Category }[];
};

/** The three rail groups, driven by `available` and `planned` in the registry. */
export function railGroups(): RailGroups {
  return {
    available: available.map((slug) => patterns.find((p) => p.slug === slug)).filter((p): p is Pattern => !!p),
    upcoming: categories
      .map((category) => ({ category, items: patterns.filter((p) => p.category === category && !isAvailable(p.slug)) }))
      .filter((g) => g.items.length > 0),
    planned,
  };
}

/** Every built pattern by category, released ones flagged, for the rail. */
export function categoryGroups(): { category: Category; items: (Pattern & { released: boolean })[] }[] {
  return categories
    .map((category) => ({ category, items: patterns.filter((p) => p.category === category).map((p) => ({ ...p, released: isAvailable(p.slug) })) }))
    .filter((g) => g.items.length > 0);
}

/** The first released pattern, where "Open Approval" and /components lead. */
export const firstAvailable = () => railGroups().available[0];
