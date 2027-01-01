import { describe, expect, it } from "vitest";
import tokenData from "@/lib/tokens.json";
import { contrast, deriveTheme, parseColor, type Rgb } from "@/theme/derive";
import { sampleThemes } from "@/theme/samples";

type Mode = "light" | "dark";
const value = (name: string, mode: Mode) => {
  const t = tokenData.tokens.find((x) => x.name === name);
  if (!t) throw new Error(`no token ${name}`);
  return parseColor(t[mode])!;
};
/** A colour at `alpha` over a background, like Tailwind's bg-danger/10. */
const over = (fg: Rgb, alpha: number, bg: Rgb): Rgb => fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha))) as Rgb;

const ratio = (a: string, b: string, mode: Mode) => contrast(value(a, mode), value(b, mode));

describe.each<Mode>(["light", "dark"])("default tokens meet the contrast rules the docs teach (%s)", (mode) => {
  it("text on surfaces reaches 4.5:1", () => {
    for (const [fg, bg] of [
      ["foreground", "background"],
      ["foreground", "card"],
      ["muted-foreground", "card"],
      ["muted-foreground", "muted"],
      ["primary-foreground", "primary"],
    ]) {
      expect(ratio(fg, bg, mode), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("the focus ring reaches 3:1 on the card and the background", () => {
    expect(ratio("ring", "card", mode)).toBeGreaterThanOrEqual(3);
    expect(ratio("ring", "background", mode)).toBeGreaterThanOrEqual(3);
  });

  it("primary-text reads at 4.5:1 on the card, the background and a primary/10 tint", () => {
    const text = value("primary-text", mode);
    const card = value("card", mode);
    expect(contrast(text, card), "on card").toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, value("background", mode)), "on background").toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, over(value("primary", mode), 0.1, card)), "on primary/10").toBeGreaterThanOrEqual(4.5);
  });

  it("status colours read as text on the card and on their own tint", () => {
    const card = value("card", mode);
    for (const s of ["info", "success", "warning", "danger"]) {
      expect(contrast(value(s, mode), card), `${s} on card`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(value(s, mode), over(value(s, mode), 0.1, card)), `${s} on ${s}/10`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

// Every brand the site offers, plus a few awkward ones: the derived primary-text must pass where the
// default one does, in both modes, on our card and background and on shadcn's own dark card.
describe("derived primary-text for custom brands", () => {
  const brands = [...sampleThemes.map((s) => s.hex), "#facc15", "#00ff00", "#ffffff", "#000000", "#808080", "#ff00ff"];
  const shadcnDarkCard = parseColor("oklch(0.205 0 0)")!;
  it.each(brands)("%s", (hex) => {
    const t = deriveTheme(hex)!;
    for (const mode of ["light", "dark"] as Mode[]) {
      const text = parseColor(t[mode]["primary-text"])!;
      const card = value("card", mode);
      const surfaces: [string, Rgb][] = [
        ["card", card],
        ["background", value("background", mode)],
        ["primary/10", over(parseColor(t[mode].primary)!, 0.1, card)],
      ];
      if (mode === "dark") surfaces.push(["shadcn dark card", shadcnDarkCard]);
      for (const [name, bg] of surfaces) expect(contrast(text, bg), `${hex} ${mode} on ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(t.report.primaryText[mode]).toBeGreaterThanOrEqual(4.5);
    }
  });
});

// What a project gets: primary-text is its own --primary with the lightness capped (light) or raised (dark).
// Swept over every hue, because the brand colour can be anything.
describe("installed primary-text follows any brand and stays readable", () => {
  const token = tokenData.tokens.find((t) => t.name === "primary-text")!;
  const limit = {
    light: Number(/min\(l, ([\d.]+)\)/.exec(token.installed!.light)![1]),
    dark: Number(/max\(l, ([\d.]+)\)/.exec(token.installed!.dark)![1]),
  };
  it.each<Mode>(["light", "dark"])("%s", (mode) => {
    const card = value("card", mode);
    // The evidence box is the hardest surface a link sits on: a status colour at 5% over the card.
    const surfaces = [card, value("background", mode), ...["success", "warning", "danger"].map((s) => over(value(s, mode), 0.05, card))];
    for (let h = 0; h < 360; h += 10) {
      for (const c of [0, 0.05, 0.1, 0.15]) {
        const text = parseColor(`oklch(${limit[mode]} ${c} ${h})`)!;
        for (const bg of surfaces) expect(contrast(text, bg), `hue ${h}, chroma ${c}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("token data", () => {
  it("every token has a role and both modes, and parses as a colour", () => {
    for (const t of tokenData.tokens) {
      expect(t.role.length, t.name).toBeGreaterThan(5);
      expect(parseColor(t.light), `${t.name} light`).not.toBeNull();
      expect(parseColor(t.dark), `${t.name} dark`).not.toBeNull();
    }
  });

  it("primary-text is separate from primary, which stays the fill colour", () => {
    const names = tokenData.tokens.map((x) => x.name);
    expect(names).toContain("primary");
    expect(names).toContain("primary-text");
  });

  it("danger follows shadcn's --destructive when a project has it", () => {
    const danger = tokenData.tokens.find((t) => t.name === "danger")!;
    expect(danger.light.startsWith("var(--destructive,")).toBe(true);
    expect(danger.dark.startsWith("var(--destructive,")).toBe(true);
  });
});
