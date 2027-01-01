import { expect, test } from "@playwright/test";

for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
  test(`the Brand button fades at the footer and stays reachable by keyboard (${size.width}px)`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/about");
    const button = page.getByRole("button", { name: "Brand colour" });
    const box = button.locator("..");
    await expect(box).toHaveCSS("opacity", "1");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(box).toHaveCSS("opacity", "0");
    await button.focus();
    await expect(box).toHaveCSS("opacity", "1");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Brand colour" })).toBeVisible();
    await page.keyboard.press("Escape");
    await button.blur();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(box).toHaveCSS("opacity", "1");
  });
}
