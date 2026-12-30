import { Rail } from "@/components/storybook/Rail";

/**
 * The Patterns pages: full window width, the pattern rail pinned on the left (its own scroll, full height),
 * one pattern page on the right in a centred column. Below lg the rail is a sticky top bar with a menu.
 * The site header is hidden here (SiteChrome), so nothing sits above the rail and it starts at the very top.
 */
export default function PatternsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <Rail />
      <div className="min-w-0">
        <div className="mx-auto w-full max-w-[1040px]">{children}</div>
      </div>
    </div>
  );
}
