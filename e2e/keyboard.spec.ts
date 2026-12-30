import { test } from "@playwright/test";
import { CARDS, expect, focused, openFixture, tabTo } from "./helpers";

test.describe("keyboard only", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page);
    // The focus point just before the card. Everything after this is keys only.
    await page.getByTestId("start").focus();
  });

  test("edit the amount, review Rev 2, then approve it", async ({ page }) => {
    const card = page.getByTestId("interactive").locator(CARDS);
    const status = card.getByRole("status");

    await tabTo(page, card.getByRole("button", { name: "Edit", exact: true }));
    await page.keyboard.press("Enter");
    const amount = card.getByLabel("Amount");
    await expect(amount, `focus is on ${await focused(page)}`).toBeFocused();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type("250");

    await tabTo(page, card.getByRole("button", { name: "Review revised request" }));
    await page.keyboard.press("Enter");

    await expect(card).toHaveAttribute("data-revision", "2");
    const heading = card.getByRole("heading", { level: 3 });
    await expect(heading).toHaveText("Refund $250.00 to Jordan Reyes");
    await expect(heading, `focus is on ${await focused(page)}`).toBeFocused();
    await expect(status).toHaveText("Revision 2 ready: Refund $250.00 to Jordan Reyes.");

    // A new revision ignores clicks for 600 ms, so a stray Enter can't approve it.
    await page.waitForTimeout(700);
    await tabTo(page, card.getByRole("button", { name: "Refund $250", exact: true }));
    await page.keyboard.press("Enter");

    await expect(status).toHaveText("Approved. Not run yet.");
    await expect(page.getByTestId("host-log")).toHaveText("revise 250|approve REQ-LIVE#2", { useInnerText: false });
    await expect(card.locator('[role="status"]')).toHaveCount(1);
  });

  test("Escape in Edit puts focus back on Edit", async ({ page }) => {
    const card = page.getByTestId("interactive").locator(CARDS);
    const edit = card.getByRole("button", { name: "Edit", exact: true });

    await tabTo(page, edit);
    await page.keyboard.press("Enter");
    await expect(card.getByLabel("Amount")).toBeFocused();
    await page.keyboard.press("Escape");

    await expect(card.getByLabel("Amount")).toHaveCount(0);
    await expect(edit, `focus is on ${await focused(page)}`).toBeFocused();
  });
});
