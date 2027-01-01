import { Copy, Monitor, Moon, Smartphone } from "lucide-react";
import Link from "next/link";
import { Preview } from "@/components/Previews";
import { cn } from "@/lib/cn";
import { REPO_URL } from "@/lib/site";
import type { Pattern } from "@/registry";
import { displayName, firstAvailable } from "./names";
import { tool, toolIcon } from "./styles";

const REASON_ID = "sb-release-reason";
const off = "cursor-not-allowed opacity-50";

/** Stand-in state names for the blurred tab row. They are hidden from assistive tech and never read as real. */
const ghostTabs = ["Running", "Recovered", "Failed", "Done"];

/**
 * The preview of a built but unreleased pattern. Everything behind the card is blurred, `inert` and
 * `aria-hidden`, so nothing there can be focused or read. The tools stay visible but `aria-disabled`, with
 * the reason linked. No source code is read for these pages, so none reaches the browser.
 */
export function UpcomingStage({ pattern }: { pattern: Pattern }) {
  const name = displayName(pattern);
  const released = firstAvailable();
  const headingId = `sb-upcoming-${pattern.slug}`;
  const disabled = { "aria-disabled": true, "aria-describedby": REASON_ID, title: "Available at release" } as const;

  return (
    // overflow-hidden: the blurred miniature is wider than a phone screen and caused sideways scroll at 375px.
    <div className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-muted/60 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <span id={REASON_ID} hidden>
          Available at release
        </span>
        <button type="button" aria-label="Dark mode for this component" {...disabled} className={cn(toolIcon, off)}>
          <Moon size={14} aria-hidden />
        </button>
        <div role="group" aria-label="Preview size" className={cn("inline-flex rounded-[9px] bg-muted p-0.5", off)}>
          <button type="button" aria-pressed="true" aria-label="Desktop" {...disabled} className="inline-flex h-6 items-center gap-1 rounded-[7px] bg-card px-2 text-xs font-medium text-foreground shadow-sm pointer-coarse:min-h-10">
            <Monitor size={14} aria-hidden />
          </button>
          <button type="button" aria-pressed="false" aria-label="Phone" {...disabled} className="inline-flex h-6 items-center gap-1 rounded-[7px] px-2 text-xs text-muted-foreground pointer-coarse:min-h-10">
            <Smartphone size={14} aria-hidden />
          </button>
        </div>
        <button type="button" {...disabled} className={cn(tool, off)}>
          <Copy size={13} aria-hidden /> Copy
        </button>
      </div>

      {/* One grid cell: the blurred preview underneath, the card on top, so the card never clips on a phone. */}
      <div className="grid min-h-[26rem] place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
        <div
          inert
          aria-hidden
          data-testid="upcoming-preview"
          className="pointer-events-none flex size-full select-none flex-col opacity-60 [filter:blur(5px)] [&_*]:animate-none! [&_*]:transition-none!"
        >
          <div className="relative min-h-[22rem] flex-1">
            <Preview slug={pattern.slug} zoom={1.5} />
          </div>
          <div className="flex justify-center pb-1 [filter:blur(3px)]">
            <div className="flex gap-0.5 rounded-full bg-muted p-[3px]">
              {ghostTabs.map((t, i) => (
                <span key={t} className={cn("h-6 rounded-full px-2.5 text-xs leading-6", i === 1 ? "bg-card text-foreground" : "text-muted-foreground")}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <section aria-labelledby={headingId} className="z-10 mx-2 w-full max-w-[400px] rounded-2xl border border-border bg-card px-5 pb-5 pt-[22px] text-center shadow-lg">
          <div aria-hidden className="mx-auto grid size-10 place-items-center rounded-xl bg-primary/10">
            <svg width="20" height="20" viewBox="0 0 14 14">
              <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2.2" className="text-primary/50" />
              <circle cx="11" cy="3" r="2" className="fill-primary" />
            </svg>
          </div>
          <h2 id={headingId} className="mt-3 text-[17px] font-semibold tracking-tight">
            {name} is upcoming
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-normal text-muted-foreground">
            It&apos;s built and in review, but not released. In v1.0 only Approval ships. The live preview, code and install open when this pattern is released.
          </p>
          <p className="mt-2 text-[13.5px] font-medium leading-normal text-success">The design guidance below is ready to use now.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link
              href={`/components/${released?.slug ?? "approval-step"}`}
              className="inline-flex h-[34px] items-center rounded-lg bg-foreground px-3.5 text-[12.5px] font-medium text-background hover:bg-foreground/90 pointer-coarse:min-h-11"
            >
              Open {released ? displayName(released) : "Approval"}
            </Link>
            <a
              href={`${REPO_URL}/blob/main/CHANGELOG.md`}
              className="inline-flex h-[34px] items-center rounded-lg border border-border bg-card px-3.5 text-[12.5px] font-medium hover:bg-muted pointer-coarse:min-h-11"
            >
              Follow the changelog
            </a>
          </div>
          <p className="mt-3 text-[11.5px] text-muted-foreground">Release date not set yet</p>
        </section>
      </div>
    </div>
  );
}

/** Where the live preview, props, code and install will go, as a blurred skeleton with one line of text on top. */
export function ArrivesAtRelease() {
  const bars = ["40%", "85%", "70%", "90%", null, "30%", "75%", "60%", "80%"];
  return (
    <div className="grid overflow-hidden rounded-2xl border border-border px-5 py-[18px] [&>*]:col-start-1 [&>*]:row-start-1">
      <div aria-hidden className="opacity-60 [filter:blur(4px)]">
        {bars.map((w, i) => (w ? <div key={i} className="my-2.5 h-2.5 rounded-md bg-border" style={{ width: w }} /> : <div key={i} className="h-[18px]" />))}
      </div>
      <p className="z-10 place-self-center rounded-[10px] border border-border bg-card px-3.5 py-2.5 text-center text-[13px]">
        The working component, its props, the code and the install command arrive with the release.
      </p>
    </div>
  );
}
