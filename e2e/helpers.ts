import { expect, type Locator, type Page } from "@playwright/test";

export const FIXTURE = "/e2e/approval";

/** 8 states in light and dark, the keyboard card and the motion card. */
export const CARD_COUNT = 8 * 2 + 2;

/** Every ApprovalStep card renders as a <section data-request>. */
export const CARDS = "section[data-request]";

/**
 * Opens the fixture and waits until it is hydrated and settled: every card's live region has its
 * message (it is set from an effect, so this proves React ran) and the entry fade has finished.
 * Checking earlier would sample half-faded colours or lose key presses.
 */
export async function openFixture(page: Page) {
  await page.goto(FIXTURE);
  await page.waitForFunction(
    ({ sel, n }) => {
      const cards = [...document.querySelectorAll<HTMLElement>(sel)];
      return (
        cards.length === n &&
        cards.every((c) => (c.querySelector('[role="status"]')?.textContent ?? "").trim() !== "" && getComputedStyle(c).opacity === "1")
      );
    },
    { sel: CARDS, n: CARD_COUNT },
  );
}

/** Presses Tab until `target` has focus, failing if it takes more than `max` presses. */
export async function tabTo(page: Page, target: Locator, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Tab never reached ${target}`);
}

/** Text of the element that has focus, for readable failures. */
export async function focused(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el ? `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 60)}"` : "nothing";
  });
}

export { expect };
