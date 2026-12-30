import { Rail } from "@/components/storybook/Rail";

/** The Storybook: the pattern rail on the left, one pattern page on the right. */
export default function StorybookLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-[272px_minmax(0,1fr)]">
      <Rail />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
