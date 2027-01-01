import { expect, test } from "@playwright/test";
import tokenData from "../src/lib/tokens.json" with { type: "json" };

// In a project with its own brand colour, text actions follow the brand and info badges stay blue.
const installed = tokenData.tokens.find((t) => t.name === "primary-text")!.installed!;

for (const mode of ["light", "dark"] as const) {
  test(`a green brand recolours the text actions, not the info badges (${mode})`, async ({ page }) => {
    await page.goto("/e2e/approval");
    const block = page.getByTestId(`${mode}-rev2`);
    const badge = block.getByText("Rev 2", { exact: true });
    const action = block.getByRole("button", { name: "Open policy" });
    const look = (el: typeof badge) =>
      el.evaluate((n) => {
        const s = getComputedStyle(n);
        return { color: s.color, background: s.backgroundColor, line: s.textDecorationLine };
      });

    const badgeBefore = await look(badge);
    const actionBefore = await look(action);
    expect(actionBefore.line).toBe("underline");

    await block.evaluate((n, text) => {
      n.style.setProperty("--primary", "#15803d");
      n.style.setProperty("--primary-text", text);
    }, installed[mode]);

    await expect.poll(async () => (await look(action)).color).not.toBe(actionBefore.color);
    expect(await look(badge)).toEqual(badgeBefore);
  });
}
