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

/** The theme's --primary as #rrggbb, the way axe reports colours. */
async function primaryHex(page: Page, theme: "light" | "dark") {
  return page.evaluate((theme) => {
    const host = document.querySelector<HTMLElement>(`[data-theme-block="${theme}"]`)!;
    const probe = document.createElement("span");
    probe.style.color = "var(--primary)";
    host.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    // Chromium keeps oklch() in computed styles; a canvas turns it into sRGB bytes.
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  }, theme);
}

type ContrastNode = { target: string; text: string; fg: string; bg: string; ratio: number; needs: number };

function contrastNodes(rule: AxeResult | undefined): ContrastNode[] {
  return (rule?.nodes ?? []).map((n) => {
    const d = (n.any[0]?.data ?? {}) as { fgColor?: string; bgColor?: string; contrastRatio?: number; expectedContrastRatio?: string };
    return {
      target: n.target.join(" "),
      text: n.html.replace(/<[^>]+>/g, "").trim().slice(0, 50),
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

/*
 * Blue text (text-primary, the --primary fill colour #2563eb used as text) is a known gap that Phase 2 fixes
 * with a primary-text token. Measured: info chips ("Rev 2", "Running", "Checking with the agent") on the
 * primary/10 tint are 4.48:1 in light (#2563eb on #e9effd) and 3.19:1 in dark (#181f2c); in dark, the
 * "Decide later" link on the card is 3.46:1 (#171717) and "Open policy" on the evidence tint 3.16:1 (#1b211f). Those nodes, and only those, are split out into the "blue text" tests marked test.fail() below.
 * Everything else, including any other contrast failure, must pass.
 * When Phase 2 lands, blue text no longer uses --primary and the marked tests report "unexpectedly passed".
 * Then delete the two marked tests AND the isBlue filter in the strict test, so no later blue text is hidden.
 */
const isBlue = (blue: string) => (n: { any: { data?: unknown }[] }) => (((n.any[0]?.data as { fgColor?: string })?.fgColor ?? "").toLowerCase() === blue);

for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility in ${theme} blocks (axe, colour contrast on)`, () => {
    test.beforeEach(async ({ page }) => openFixture(page));

    test("no violations apart from blue text", async ({ page }) => {
      const results = await scan(page, theme);
      noteIncomplete(results, theme);
      const blue = await primaryHex(page, theme);
      const others = results.violations.flatMap((r) => {
        if (r.id !== "color-contrast") return [r];
        const nodes = r.nodes.filter((n) => !isBlue(blue)(n));
        return nodes.length ? [{ ...r, nodes }] : [];
      });
      expect(describe(others)).toBe("");
    });

    test("blue text meets 4.5:1 (Phase 2 gap)", async ({ page }) => {
      // Expected to fail until Phase 2's primary-text token lands. See the note above.
      test.fail();
      const results = await scan(page, theme);
      const blue = await primaryHex(page, theme);
      const nodes = contrastNodes(results.violations.find((r) => r.id === "color-contrast")).filter((n) => n.fg === blue);
      test.info().annotations.push({ type: "phase 2 contrast gap", description: `${theme}: ${nodes.length} node(s), primary ${blue}\n${rows(nodes)}` });
      expect(nodes, `Blue text below 4.5:1 in ${theme}:\n${rows(nodes)}`).toEqual([]);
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
