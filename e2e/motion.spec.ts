import type { Page } from "@playwright/test";
import { test } from "@playwright/test";
import { CARDS, expect, openFixture } from "./helpers";

/** Running animations (CSS or Web Animations) inside each card, keyed by its wrapper. */
async function animationsPerCard(page: Page): Promise<Record<string, number>> {
  return page.locator(CARDS).evaluateAll((cards) =>
    Object.fromEntries(
      cards.map((c) => [
        c.closest("[data-testid]")?.getAttribute("data-testid") ?? c.getAttribute("data-request"),
        c.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
      ]),
    ),
  );
}

/** Clicks Remount and returns the lowest opacity the new card showed over the next 600 ms. */
async function remountMinOpacity(page: Page) {
  const motion = page.getByTestId("motion");
  await motion.getByRole("button", { name: "Remount" }).click();
  return motion.evaluate(
    (root) =>
      new Promise<number>((resolve) => {
        let min = 1;
        const t0 = performance.now();
        const tick = () => {
          const card = root.querySelector<HTMLElement>("section[data-request]");
          if (card) min = Math.min(min, parseFloat(getComputedStyle(card).opacity));
          if (performance.now() - t0 < 600) requestAnimationFrame(tick);
          else resolve(min);
        };
        tick();
      }),
  );
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("no card has a running animation", async ({ page }) => {
    await openFixture(page);
    const counts = await animationsPerCard(page);
    expect(Object.entries(counts).filter(([, n]) => n > 0)).toEqual([]);
  });

  test("a new card appears without a fade", async ({ page }) => {
    await openFixture(page);
    expect(await remountMinOpacity(page)).toBe(1);
  });
});

// The same checks with motion allowed, to prove they can see an animation at all.
test.describe("motion allowed (control)", () => {
  test.use({ reducedMotion: "no-preference" });

  test("spinners run while running or checking", async ({ page }) => {
    await openFixture(page);
    const counts = await animationsPerCard(page);
    expect(counts["light-running"]).toBeGreaterThan(0);
    expect(counts["light-clarifying"]).toBeGreaterThan(0);
  });

  test("a new card fades in", async ({ page }) => {
    await openFixture(page);
    expect(await remountMinOpacity(page)).toBeLessThan(1);
  });
});
