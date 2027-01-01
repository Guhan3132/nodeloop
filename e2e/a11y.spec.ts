import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test } from "@playwright/test";
import { CARDS, expect, openFixture } from "./helpers";

type AxeResults = Awaited<ReturnType<AxeBuilder["analyze"]>>;
type AxeResult = AxeResults["violations"][number];

/** Axe on one theme's blocks, with every rule on, colour contrast included. */
async function scan(page: Page, theme: "light" | "dark") {
  let axe = new AxeBuilder({ page }).include(`[data-theme-block="${theme}"]`);
  // The keyboard and motion cards are light-only.
  if (theme === "light") axe = axe.include('[data-testid="interactive"]').include('[data-testid="motion"]');
  return axe.options({ rules: { "color-contrast": { enabled: true } } }).analyze();
}

type ContrastNode = { target: string; text: string; fg: string; bg: string; ratio: number; needs: number };

function contrastNodes(rule: AxeResult | undefined): ContrastNode[] {
  return (rule?.nodes ?? []).map((n) => {
    const d = (n.any[0]?.data ?? {}) as { fgColor?: string; bgColor?: string; contrastRatio?: number; expectedContrastRatio?: string };
    return {
      target: n.target.join(" "),
      text: n.html.split("<").map((part) => part.slice(part.indexOf(">") + 1)).join("").trim().slice(0, 50),
      fg: (d.fgColor ?? "").toLowerCase(),
      bg: (d.bgColor ?? "").toLowerCase(),
      ratio: d.contrastRatio ?? 0,
      needs: parseFloat(d.expectedContrastRatio ?? "4.5"),
    };
  });
}

const describe = (v: AxeResult[]) =>
  v.map((r) => `${r.id} (${r.impact}): ${r.help}\n` + r.nodes.map((n) => `  ${n.target.join(" ")}  ${n.failureSummary?.split("\n").join(" ")}`).join("\n")).join("\n");

const rows = (nodes: ContrastNode[]) => nodes.map((n) => `  ${n.ratio}:1 (needs ${n.needs}:1)  ${n.fg} on ${n.bg}  "${n.text}"  ${n.target}`).join("\n");

/** Contrast results that axe couldn't decide (overlaps, gradients). They aren't violations, so they're listed here. */
function noteIncomplete(results: AxeResults, theme: string) {
  const inc = results.incomplete.find((r) => r.id === "color-contrast");
  if (inc?.nodes.length) {
    test.info().annotations.push({
      type: "axe incomplete",
      description: `${theme}: colour contrast not decided for ${inc.nodes.length} node(s): ` + inc.nodes.map((n) => n.target.join(" ")).join(", "),
    });
  }
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility in ${theme} blocks (axe, colour contrast on)`, () => {
    test.beforeEach(async ({ page }) => openFixture(page));

    // Strict: every rule, colour contrast included. Blue text uses the primary-text token since Phase 2
    // (light #1d4ed8, dark #7aa2ff), so no node is set aside any more.
    test("no violations", async ({ page }) => {
      const results = await scan(page, theme);
      noteIncomplete(results, theme);
      const contrast = contrastNodes(results.violations.find((r) => r.id === "color-contrast"));
      expect(describe(results.violations), `contrast below the minimum in ${theme}:\n${rows(contrast)}`).toBe("");
    });
  });
}

test.describe("live region", () => {
  test("every card has exactly one polite status region", async ({ page }) => {
    await openFixture(page);
    const cards = page.locator(CARDS);
    const n = await cards.count();
    for (let i = 0; i < n; i++) {
      const status = cards.nth(i).locator('[role="status"]');
      await expect(status, `card ${i} (${await cards.nth(i).getAttribute("data-request")})`).toHaveCount(1);
      await expect(status).toHaveAttribute("aria-live", "polite");
    }
  });
});
