/** Shared class strings for the landing, header and footer. Radii follow the v4 system: 10 for buttons, 14 for cards. */

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const btn = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border font-medium motion-safe:transition-colors ${focusRing}`;

/** Hero and CTA buttons: 44px and full width on phones, 40px and auto width from sm. */
export const btnLg = `${btn} h-11 w-full px-4 text-[15px] sm:h-10 sm:w-auto sm:text-sm`;
/** Header and card buttons. */
export const btnSm = `${btn} h-8 px-3 text-[13px] pointer-coarse:h-11`;

export const dark = "border-foreground bg-foreground text-background hover:bg-foreground/85";
export const primary = "border-primary bg-primary text-primary-foreground hover:bg-primary/90";
export const outline = "border-border bg-background text-foreground hover:bg-foreground/5";

export const tag = "inline-flex items-center rounded-full px-[7px] py-px text-[11.5px] font-semibold leading-[1.5] whitespace-nowrap";
export const tagAvailable = `${tag} bg-success/10 text-success`;
export const tagNew = `${tag} bg-[#fbe9ed] text-[#a51d3b]`;
/** Primary darkened a touch so the tag text clears 4.5:1 on its tint (Phase 2 adds a primary-text token for this). */
export const tagUpcoming = `${tag} bg-primary/10 text-primary-text`;
export const tagPlanned = `${tag} bg-muted text-muted-foreground`;

export const eyebrow = "font-mono text-xs text-muted-foreground";
export const h2 = "text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[32px]";
