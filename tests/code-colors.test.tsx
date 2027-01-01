import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The dark code block colours in globals.css (VS Code Dark+ style). */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const block = css.slice(css.indexOf(".code-dark {"), css.indexOf("}", css.indexOf(".code-dark {")));
const vars = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("dark code blocks", () => {
  it("use a VS Code Dark+ background", () => {
    expect(vars["code-bg"]).toBe("#1e1e1e");
  });

  const text = Object.entries(vars).filter(([k]) => k.startsWith("sh-") || k === "code-text" || k === "code-muted");
  it.each(text)("--%s (%s) meets 4.5:1 on the code background and the header bar", (_, hex) => {
    expect(ratio(hex, vars["code-bg"])).toBeGreaterThanOrEqual(4.5);
    expect(ratio(hex, vars["code-bar"])).toBeGreaterThanOrEqual(4.5);
  });
});
