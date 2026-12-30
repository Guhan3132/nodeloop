import type { Page } from "@playwright/test";
import { test } from "@playwright/test";
import { CARDS, expect, openFixture } from "./helpers";

/** Elements wider than the viewport, widest first, so a failure names the culprit. */
async function widest(page: Page, scope = "body") {
  return page.evaluate((scope) => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll<HTMLElement>(`${scope} *`)]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.right > vw + 1 && r.width > 0)
      .sort((a, b) => b.r.right - a.r.right)
      .slice(0, 5)
      .map(({ el, r }) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(r.right)} (viewport ${vw})`);
  }, scope);
}

/**
 * For each card: content wider than the card (scrollWidth > clientWidth), the card sticking out of its
 * container, or a visible descendant sticking out of the card. Screen-reader-only text is skipped.
 */
async function cardOverflow(page: Page) {
  return page.locator(CARDS).evaluateAll((cards) =>
    cards.flatMap((card) => {
      const id = `${card.getAttribute("data-request")}#${card.getAttribute("data-revision")} (${card.closest("[data-testid]")?.getAttribute("data-testid")})`;
      const out: string[] = [];
      if (card.scrollWidth > card.clientWidth) out.push(`${id}: scrollWidth ${card.scrollWidth} > clientWidth ${card.clientWidth}`);
      const c = card.getBoundingClientRect();
      const p = card.parentElement!.getBoundingClientRect();
      if (c.right > p.right + 0.5 || c.left < p.left - 0.5) out.push(`${id}: card ${Math.round(c.left)}–${Math.round(c.right)} outside container ${Math.round(p.left)}–${Math.round(p.right)}`);
      for (const el of card.querySelectorAll<HTMLElement>("*")) {
        if (el.closest(".sr-only") || el.hidden) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        if (r.right > c.right + 0.5 || r.left < c.left - 0.5)
          out.push(`${id}: <${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 40)}" spans ${Math.round(r.left)}–${Math.round(r.right)}, card ${Math.round(c.left)}–${Math.round(c.right)}`);
      }
      return out;
    }),
  );
}

const VIEWPORTS = [
  { name: "320px wide", viewport: { width: 320, height: 800 }, deviceScaleFactor: 1 },
  // 1280×1024 at 400% zoom lays out like a 320×256 CSS-pixel window at 4 device pixels per CSS pixel.
  { name: "1280px at 400% zoom", viewport: { width: 320, height: 256 }, deviceScaleFactor: 4 },
];

for (const vp of VIEWPORTS) {
  test.describe(`reflow at ${vp.name}`, () => {
    test.use({ viewport: vp.viewport, deviceScaleFactor: vp.deviceScaleFactor });

    test("the fixture content has no sideways scroll", async ({ page }) => {
      await openFixture(page);
      const out = (await widest(page, "main")).join("\n");
      expect(out, `inside <main>, wider than the viewport:\n${out}`).toBe("");
    });

    test("the whole page, site header included, has no sideways scroll", async ({ page }) => {
      // Known, not part of ApprovalStep: at 320 CSS px the site header's "Get started" link ends at
      // 377px (src/components/Header.tsx, the header row doesn't wrap or shrink). Expected to fail until
      // the header is fixed; it then reports "unexpectedly passed" and this marker should go.
      test.fail();
      await openFixture(page);
      const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      expect(sw, `scrollWidth ${sw} > clientWidth ${cw}\n${(await widest(page)).join("\n")}`).toBeLessThanOrEqual(cw);
    });

    test("no card overflows or clips", async ({ page }) => {
      await openFixture(page);
      const problems = await cardOverflow(page);
      expect(problems, problems.join("\n")).toEqual([]);
    });
  });
}

/** Buttons whose label is cut off: content larger than the box, or the box outside its card. */
async function clippedButtons(page: Page) {
  return page.locator(`${CARDS} button`).evaluateAll((buttons) =>
    buttons.flatMap((b) => {
      const card = b.closest("section[data-request]")!;
      const name = `"${(b.textContent ?? "").trim()}" in ${card.getAttribute("data-request")} (${card.closest("[data-testid]")?.getAttribute("data-testid")})`;
      const out: string[] = [];
      if (b.scrollWidth > b.clientWidth + 1) out.push(`${name}: scrollWidth ${b.scrollWidth} > ${b.clientWidth}`);
      if (b.scrollHeight > b.clientHeight + 1) out.push(`${name}: scrollHeight ${b.scrollHeight} > ${b.clientHeight}`);
      const r = b.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      if (r.right > c.right + 0.5 || r.left < c.left - 0.5) out.push(`${name}: spans ${Math.round(r.left)}–${Math.round(r.right)}, card ${Math.round(c.left)}–${Math.round(c.right)}`);
      return out;
    }),
  );
}

for (const vp of [
  { name: "1280px", viewport: { width: 1280, height: 720 } },
  { name: "320px", viewport: { width: 320, height: 800 } },
]) {
  test.describe(`200% text at ${vp.name}`, () => {
    test.use({ viewport: vp.viewport });

    test("action labels are not clipped", async ({ page }) => {
      await openFixture(page);
      const reject = page.locator(`${CARDS} button`, { hasText: /^Reject$/ }).first();
      const before = parseFloat(await reject.evaluate((el) => getComputedStyle(el).fontSize));
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const after = parseFloat(await reject.evaluate((el) => getComputedStyle(el).fontSize));
      expect(after, "button text should double with the root font size").toBeCloseTo(before * 2, 0);

      // Text set in px doesn't follow the root size. Not a failure here, but worth knowing.
      const fixed = await page.locator(CARDS).first().evaluate((card) => {
        const sizes = new Set<string>();
        for (const el of card.querySelectorAll<HTMLElement>("*")) {
          if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs < 20) sizes.add(`${el.tagName.toLowerCase()} ${fs}px "${(el.textContent ?? "").trim().slice(0, 30)}"`);
        }
        return [...sizes];
      });
      if (fixed.length) test.info().annotations.push({ type: "text that did not scale", description: fixed.join("\n") });

      const problems = await clippedButtons(page);
      expect(problems, problems.join("\n")).toEqual([]);
    });
  });
}
