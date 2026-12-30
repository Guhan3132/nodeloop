import { Rail } from "@/components/storybook/Rail";

/** The Storybook: the pattern rail on the left, one pattern page on the right. */
export default function StorybookLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-[28px_272px_minmax(0,1fr)_28px]">
      <Gutter side="left" />
      <Rail />
      <div className="min-w-0">{children}</div>
      <Gutter side="right" />
    </div>
  );
}

/** The hatched edge from the boards, shown from lg up. */
function Gutter({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={`hidden border-border lg:block ${side === "left" ? "border-r" : "border-l"} bg-[repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_7px)]`}
    />
  );
}
