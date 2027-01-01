/**
 * Turns the token list (src/lib/tokens.json) into CSS. The same output is used for the site's own
 * stylesheet, the Get started snippet and, as cssVars, the registry, so they can never disagree.
 */

/** `installed` is set when a project should get a different value from this site: one that follows its own brand colour. */
export type TokenEntry = { name: string; group: string; role: string; light: string; dark: string; installed?: { light: string; dark: string } };

/** The value a project gets: from the registry, or by pasting the Get started snippet. */
export const installedValue = (t: TokenEntry, mode: "light" | "dark") => t.installed?.[mode] ?? t[mode];

const block = (selector: string, entries: [string, string][], extra: string[] = []) =>
  `${selector} {\n${[...entries.map(([k, v]) => `  --${k}: ${v};`), ...extra.map((e) => `  ${e}`)].join("\n")}\n}`;

/** A stylesheet with a light and a dark block. `withScheme` also sets color-scheme, for the site.
 * `installed` writes the values a project gets instead of this site's own. */
export function tokenCss(tokens: TokenEntry[], options: { light?: string; dark?: string; withScheme?: boolean; installed?: boolean } = {}) {
  const { light = ":root", dark = ".dark", withScheme = false, installed = false } = options;
  const pick = (t: TokenEntry, mode: "light" | "dark") => (installed ? installedValue(t, mode) : t[mode]);
  return [
    block(light, tokens.map((t) => [t.name, pick(t, "light")]), withScheme ? ["color-scheme: light;"] : []),
    block(dark, tokens.map((t) => [t.name, pick(t, "dark")]), withScheme ? ["color-scheme: dark;"] : []),
  ].join("\n\n");
}

/** The Tailwind v4 mapping, so classes like bg-card and text-danger exist. */
export function themeInlineCss(tokens: TokenEntry[]) {
  return `@theme inline {\n${tokens.map((t) => `  --color-${t.name}: var(--${t.name});`).join("\n")}\n}`;
}
