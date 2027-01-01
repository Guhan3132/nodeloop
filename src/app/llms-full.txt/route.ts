import { LATEST_RELEASE, categoryInfo, isAvailable, patterns, planned } from "@/registry";
import { guidance } from "@/registry/guidance";
import { usage } from "@/registry/usage";
import { REPO_URL, SITE_URL } from "@/lib/site";

/**
 * /llms-full.txt: the long companion to /llms.txt, for AI assistants that want everything in one file.
 * Built from the same registry data as the pattern pages, so it changes when a pattern changes.
 * Only released patterns get full detail; upcoming and planned ones are listed by name.
 */
export const dynamic = "force-static";

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
/** A fenced code block as one piece, so the blank lines between sections never land inside it. */
const fence = (lang: string, code: string) => "```" + lang + "\n" + code.trim() + "\n```";

function released() {
  return patterns
    .filter((p) => isAvailable(p.slug))
    .map((p) => {
      const props = p.props.map((x) => `- \`${x.name}\` (${x.type}): ${x.desc}`).join("\n");
      return [
        `## ${p.title} (\`${p.slug}\`)`,
        p.summary,
        `Page: ${SITE_URL}/components/${p.slug}`,
        `### Install`,
        "With the shadcn CLI, pinned to this release (recommended):",
        fence("bash", `npx shadcn@latest add "${SITE_URL}/r/v${LATEST_RELEASE}/${p.slug}.json"`),
        "Or always the latest:",
        fence("bash", `npx shadcn@latest add "${SITE_URL}/r/${p.slug}.json"`),
        "Requirements: React, Tailwind CSS v4, TypeScript, the shadcn theme tokens and a `cn` helper in `@/lib/utils`.",
        `### Why`,
        p.why,
        ...(guidance[p.slug]?.length ? [`### Guidance`, guidance[p.slug].join("\n\n")] : []),
        `### Do`,
        list(p.dos),
        `### Don't`,
        list(p.donts),
        `### Accessibility`,
        list(p.a11y),
        `### Props`,
        props,
        ...(usage[p.slug] ? [`### Usage`, fence("tsx", usage[p.slug])] : []),
      ].join("\n\n");
    })
    .join("\n\n");
}

export function GET() {
  const upcoming = patterns.filter((p) => !isAvailable(p.slug));
  const body = [
    "# Nodeloop",
    `> Open-source React UI patterns (MIT) for AI agents that act. Release ${LATEST_RELEASE} ships one pattern, Approval: a decision card that shows the exact action, the evidence and the impact, lets people narrow or correct it, and keeps what they approved apart from what actually ran. Built with React and Tailwind, installable with the shadcn CLI.`,
    `Site: ${SITE_URL}\nSource: ${REPO_URL}\nShort index: ${SITE_URL}/llms.txt`,
    "Each pattern belongs to one of four jobs:",
    list(Object.entries(categoryInfo).map(([c, info]) => `${c}: ${info}`)),
    "# Released patterns",
    released(),
    "# Upcoming patterns",
    "Built and in review. They have no code or install yet; each one ships in its own release.",
    list(upcoming.map((p) => `${p.title} (${p.category}): ${p.summary}`)),
    ...(planned.length ? ["# Planned", list(planned.map((p) => `${p.title} (${p.category})`))] : []),
    "# Theming",
    `Every component reads shadcn-style colour tokens, so one brand colour restyles it in light and dark. Presets: \`npx shadcn@latest add "${SITE_URL}/r/theme-violet.json"\` (also blue, graphite, indigo, teal, green, amber, orange, pink, navy). Your own colour: \`npx shadcn@latest add "${SITE_URL}/r/theme-brand.json"\`, then wrap your app in \`<NodeloopTheme brand="#7c3aed">\`. More: ${SITE_URL}/tokens`,
  ].join("\n\n");

  return new Response(body + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
