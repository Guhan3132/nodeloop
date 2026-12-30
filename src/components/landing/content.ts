import { available, patterns, planned, type Pattern } from "@/registry";
import { REPO_URL, SITE_URL } from "@/lib/site";

/**
 * Landing-only data. Everything counted here comes from the registry's `patterns`, `available` and
 * `planned`, so a new release changes the page without editing it.
 */

/**
 * The install command shown on the page. The full URL works in any project with shadcn set up;
 * the short `@nodeloop/approval-step` form only works after adding a "registries" entry to components.json.
 */
export const INSTALL_COMMAND = `npx shadcn@latest add "${SITE_URL}/r/approval-step.json"`;

/** The Patterns pages, opened on Approval. The landing calls this "Patterns" everywhere. */
export const PATTERNS_HREF = "/components/approval-step";
/** Old name, still imported by the header and footer. */
export const STORYBOOK_HREF = PATTERNS_HREF;
export const ALL_PATTERNS_HREF = "/components";
export const CHANGELOG_HREF = `${REPO_URL}/blob/main/CHANGELOG.md`;

/** Short names and one-line blurbs for the landing. Registry titles are longer ("Tool-call timeline"). */
const short: Record<string, { label: string; blurb?: string }> = {
  "approval-step": { label: "Approval", blurb: "A decision card for actions that need a yes: evidence, a way to narrow it, and a receipt." },
  "tool-timeline": { label: "Tool timeline", blurb: "What the agent did, failures included." },
  "plan-preview": { label: "Plan", blurb: "Edit steps, then a live checklist." },
  "streaming-response": { label: "Streaming", blurb: "Text as it's written, with stop." },
  citations: { label: "Citations", blurb: "Sources next to each claim." },
  "prompt-composer": { label: "Prompt composer" },
  "tool-permissions": { label: "Tool permissions" },
  "error-recovery": { label: "Error recovery" },
  "chat-thread": { label: "Chat thread" },
  "confidence-badge": { label: "Confidence" },
  "agent-memory": { label: "Memory" },
  "human-handoff": { label: "Hand-off" },
  "multi-agent-status": { label: "Multi-agent" },
};

/** The order upcoming patterns are featured in. Anything not listed follows in registry order. */
const featured = ["tool-timeline", "plan-preview", "streaming-response", "citations", "prompt-composer", "tool-permissions", "error-recovery"];

export type LandingPattern = { slug: string; label: string; blurb?: string };

const toLanding = (p: Pattern): LandingPattern => ({ slug: p.slug, label: short[p.slug]?.label ?? p.title, blurb: short[p.slug]?.blurb });

const rank = (slug: string) => {
  const i = featured.indexOf(slug);
  return i === -1 ? featured.length : i;
};

export const availablePatterns: LandingPattern[] = patterns.filter((p) => available.includes(p.slug)).map(toLanding);

export const upcomingPatterns: LandingPattern[] = patterns
  .filter((p) => !available.includes(p.slug))
  .map((p, i) => ({ p, i }))
  .sort((a, b) => rank(a.p.slug) - rank(b.p.slug) || a.i - b.i)
  .map(({ p }) => toLanding(p));

export const plannedPatterns = planned;

/** The first available pattern leads the page. The first release ships Approval only. */
export const lead: LandingPattern = availablePatterns[0] ?? toLanding(patterns[0]);
