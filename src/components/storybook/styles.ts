/** Shared class names for the Patterns page tools. Kept out of the client modules so server components can use them. */
/** Size, shape and focus ring only. `cn` here does not merge conflicting classes, so colours and padding are added once, never overridden. */
const toolShape =
  "inline-flex h-7 items-center gap-1.5 rounded-lg border text-xs font-medium pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const toolPlain = "border-border bg-card text-foreground/80 hover:bg-muted hover:text-foreground";

export const tool = `${toolShape} ${toolPlain} px-2.5`;
export const toolIcon = `${toolShape} ${toolPlain} px-2`;
export const toolDark = `${toolShape} border-foreground bg-foreground px-2.5 text-background hover:bg-foreground/90`;

export const TAG_STYLE = {
  available: "bg-success/10 text-success",
  // Primary darkened a little, so the small tag text stays above 4.5:1 on the tinted fill and on the grey selected row.
  upcoming: "bg-primary/10 text-[color-mix(in_oklab,var(--primary)_78%,black)]",
  planned: "bg-muted text-muted-foreground",
  // The rose "New" tag from the canvas: #a51d3b on #fbe9ed is 6.4:1.
  new: "bg-[#fbe9ed] text-[#a51d3b]",
};

export const tagBase = "shrink-0 whitespace-nowrap rounded-full px-1.5 py-px text-[10.5px] font-semibold";
