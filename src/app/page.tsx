import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { ApprovalPreview } from "@/components/landing/ApprovalPreview";
import { CopyInstall } from "@/components/landing/CopyInstall";
import { ALL_PATTERNS_HREF, INSTALL_COMMAND, lead, plannedPatterns, STORYBOOK_HREF, upcomingPatterns } from "@/components/landing/content";
import { btnLg, btnSm, dark, eyebrow, focusRing, h2, outline, tagAvailable, tagPlanned, tagUpcoming } from "@/components/landing/ui";
import { LATEST_RELEASE } from "@/registry";
import { REPO_URL, SITE_URL } from "@/lib/site";

const homeJsonLd = [
  { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Nodeloop", description: "A React approval card for AI agent actions, and more agent UI patterns on the way." },
  {
    "@type": "SoftwareSourceCode",
    "@id": `${SITE_URL}/#source`,
    name: "Nodeloop",
    description: "Open-source React components for AI agent UIs, starting with an approval card for consequential actions.",
    codeRepository: REPO_URL,
    license: "https://opensource.org/licenses/MIT",
    programmingLanguage: "TypeScript",
    runtimePlatform: "React",
    url: SITE_URL,
  },
];

/** The content column: 1120px with hairline sides on wide screens, as on board 13. */
const wrap = "mx-auto max-w-[1120px] lg:border-x lg:border-border/60";
const section = "border-t border-dashed border-border px-5 py-12 sm:px-10 sm:py-14 lg:px-14";

const does = [
  { kicker: "Review", dot: "bg-danger", color: "text-danger", title: "See the evidence", body: "The exact action, the policy or source behind it, when it was checked, and what stays the same." },
  { kicker: "Refine", dot: "bg-primary", color: "text-primary-text", title: "Narrow it, don't restart", body: "Change $300 to $200 in the card. The edit becomes a new revision you review before anything runs." },
  { kicker: "Verify", dot: "bg-success", color: "text-success", title: "Know what really ran", body: "Approved never reads as done. The receipt keeps your decision and the real outcome side by side." },
];

const builtIn = [
  { title: "Light and dark", body: "Every component ships both, at 4.5:1 contrast." },
  { title: "Your brand colour", body: "One hex re-themes it; your font is kept." },
  { title: "Accessible", body: "Keyboard, screen reader and reduced motion, tested." },
  { title: "Copy, don't depend", body: "shadcn install into your repo. MIT." },
];

/** Upcoming patterns shown by name in the tab strip and the grid; the rest are counted. */
const TABS = 4;
const GRID = 7;

export default function Home() {
  const tabs = upcomingPatterns.slice(0, TABS);
  const tabsRest = upcomingPatterns.length - tabs.length;
  const grid = upcomingPatterns.slice(0, GRID);
  const gridRest = upcomingPatterns.slice(GRID);

  return (
    <main>
      <JsonLd data={homeJsonLd} />

      {/* Hero: centred on a faint grid, one strong call to action. */}
      <section aria-labelledby="hero-title" className="relative isolate border-b border-border/60">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(color-mix(in_oklab,var(--border)_55%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_oklab,var(--border)_55%,transparent)_1px,transparent_1px)] bg-[size:56px_56px] bg-[position:-1px_-1px] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        />
        <div className={`${wrap} px-5 pb-10 pt-7 text-center sm:px-14 sm:pb-10 sm:pt-[72px]`}>
          <Link
            href={STORYBOOK_HREF}
            className={`inline-flex h-[30px] items-center gap-2 rounded-full border border-border bg-background pl-1.5 pr-3 text-[13px] hover:bg-foreground/[0.03] ${focusRing}`}
          >
            <span className={tagAvailable}>New</span>
            {lead.label} pattern
            <span aria-hidden className="hidden text-muted-foreground sm:inline">
              ·
            </span>
            <span className="hidden text-primary-text sm:inline">
              Read the guidance <span aria-hidden>→</span>
            </span>
          </Link>
          <h1 id="hero-title" className="mx-auto mt-4 max-w-[820px] text-[38px] font-semibold leading-[1.05] tracking-[-0.03em] sm:mt-[22px] sm:text-[60px] sm:leading-[1.04] sm:tracking-[-0.035em]">
            Agents that ask <br className="hidden sm:inline" />
            before they act.
          </h1>
          <p className="mx-auto mt-3 max-w-[620px] text-[15.5px] leading-normal text-muted-foreground sm:mt-5 sm:text-lg sm:leading-[1.55]">
            <span className="sm:hidden">A React approval card: the exact action, the evidence, a way to narrow it, and a receipt.</span>
            <span className="hidden sm:inline">
              Nodeloop is a React approval card for agent actions that move money, send messages or change access: the exact action, the evidence, a way to narrow it, and a receipt of
              what really ran.
            </span>
          </p>
          <div className="mt-[18px] grid gap-2 sm:mt-7 sm:flex sm:justify-center sm:gap-2.5">
            <Link href={STORYBOOK_HREF} className={`${btnLg} ${dark}`}>
              Open the Storybook
            </Link>
            <Link href={ALL_PATTERNS_HREF} className={`${btnLg} ${outline}`}>
              Browse all patterns
            </Link>
          </div>
          <p className="mt-4 hidden font-mono text-[12.5px] text-muted-foreground sm:block">
            <span className="sr-only">Install with the shadcn CLI: </span>
            <code className="select-all">{INSTALL_COMMAND}</code>
          </p>
        </div>
      </section>

      {/* Preview band: the real card over a muted helpdesk, with a dark caption bar on the bottom edge. */}
      <section aria-labelledby="preview-title" className="border-b border-border/60 bg-muted/60 pb-8 sm:pb-16">
        <h2 id="preview-title" className="sr-only">
          Try the {lead.label} card
        </h2>
        <div className="flex px-3.5 pt-4 sm:justify-center sm:px-0 sm:pt-0">
          <ul
            aria-label="Patterns"
            className="flex max-w-full gap-1.5 overflow-x-auto [scrollbar-width:none] text-[12.5px] sm:rounded-b-[18px] sm:border sm:border-t-0 sm:border-border/70 sm:bg-background sm:px-3 sm:py-2.5 sm:text-[13px]"
          >
            <li>
              <Link href={STORYBOOK_HREF} className={`inline-flex h-[30px] items-center gap-1.5 whitespace-nowrap rounded-[9px] bg-foreground px-3 font-medium text-background ${focusRing}`}>
                {lead.label}
                <span className="hidden rounded-full bg-success/25 px-[7px] py-px text-[11.5px] font-semibold text-[oklch(0.86_0.11_165)] sm:inline">Available</span>
              </Link>
            </li>
            {tabs.map((p, i) => (
              <li key={p.slug} className={i >= 2 ? "hidden sm:block" : undefined}>
                <Link
                  href={`/components/${p.slug}`}
                  className={`inline-flex h-[30px] items-center gap-1.5 whitespace-nowrap rounded-[9px] px-2.5 text-muted-foreground hover:bg-foreground/5 hover:text-foreground ${focusRing}`}
                >
                  {p.label}
                  <span className="hidden sm:inline">
                    <span className={tagUpcoming}>Soon</span>
                  </span>
                  <span className="sm:hidden">· Soon</span>
                </Link>
              </li>
            ))}
            {tabsRest > 0 && (
              <li className="hidden sm:block">
                <Link href={ALL_PATTERNS_HREF} className={`inline-flex h-[30px] items-center whitespace-nowrap rounded-[9px] px-2.5 text-muted-foreground hover:bg-foreground/5 hover:text-foreground ${focusRing}`}>
                  +{tabsRest} more
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div className="relative mx-auto mt-3 max-w-[1088px] px-3.5 sm:mt-9 sm:px-6">
          <div className="grid">
            {/* The helpdesk is decoration: hidden from assistive tech and on phones. */}
            <div
              aria-hidden
              className="col-start-1 row-start-1 hidden min-h-[560px] overflow-hidden rounded-2xl border border-border bg-background shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:grid sm:grid-cols-[1fr] md:grid-cols-[200px_1fr] lg:grid-cols-[200px_1fr_260px]"
            >
              <div className="hidden border-r border-border/60 bg-muted/30 p-4 md:block">
                <p className="mb-3.5 text-[13px] font-semibold">Helpdesk</p>
                <Skeleton w="80%" />
                <Skeleton w="60%" />
                <Skeleton w="70%" />
                <Skeleton w="50%" />
                <p className="mt-6 rounded-lg bg-muted px-2 py-2 text-xs">Dana Ortiz · #48213</p>
                <Skeleton w="65%" />
              </div>
              <div className="px-[22px] py-[18px] text-[13px] leading-normal">
                <div className="flex justify-end">
                  <p className="max-w-[62%] rounded-[14px] bg-muted px-3 py-2">My lamp arrived broken. Can I get my $300 back?</p>
                </div>
                <div className="mt-3 max-w-[80%]">
                  <p className="text-xs font-semibold">Support agent</p>
                  <p className="mt-1">I&apos;m sorry about that. I&apos;m checking this with a teammate now.</p>
                </div>
              </div>
              <div className="hidden border-l border-border/60 bg-muted/30 p-4 lg:block">
                <p className="mb-2.5 text-xs font-semibold">Order #48213</p>
                <Skeleton w="90%" first />
                <Skeleton w="70%" />
                <Skeleton w="80%" />
              </div>
            </div>
            <div className="col-start-1 row-start-1 w-full justify-self-center sm:mb-24 sm:mt-[156px] xl:mt-[124px] sm:max-w-[652px] sm:px-4">
              <ApprovalPreview />
            </div>
          </div>

          <div className="absolute -bottom-7 left-1/2 hidden w-[min(720px,calc(100%-3rem))] -translate-x-1/2 items-center gap-3.5 rounded-[14px] bg-foreground py-3 pl-4 pr-3.5 text-background shadow-[0_16px_40px_-16px_rgba(0,0,0,0.5)] sm:flex">
            <Logo size={22} mono className="shrink-0" />
            <div className="text-[13px] leading-[1.4]">
              <p className="font-semibold">
                {lead.label} · available in {LATEST_RELEASE}
              </p>
              <p className="text-background/75">A real preview. Try blocked, editing, revision, running and receipt in the Storybook.</p>
            </div>
            <Link href={STORYBOOK_HREF} className={`${btnSm} ml-auto shrink-0 border-background bg-background text-foreground hover:bg-background/90 focus-visible:outline-background`}>
              Try it in Storybook
            </Link>
          </div>
        </div>
      </section>

      <div className={wrap}>
        <section aria-labelledby="does-title" className={`${section} border-t-0 sm:pt-[84px]`}>
          <p className={eyebrow}>01 · What the card does</p>
          <h2 id="does-title" className={`${h2} mt-2.5`}>
            Consent people can trust, <br className="hidden sm:inline" />
            not another Approve button.
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {does.map((d) => (
              <li key={d.kicker} className="rounded-[14px] border border-border/70 bg-background p-4">
                <p className={`flex items-center gap-1.5 text-xs font-semibold ${d.color}`}>
                  <span aria-hidden className={`size-2 rounded-full ${d.dot}`} />
                  {d.kicker}
                </p>
                <h3 className="mt-2.5 text-base font-semibold">{d.title}</h3>
                <p className="mt-1.5 text-sm leading-[1.55] text-muted-foreground">{d.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="patterns" aria-labelledby="patterns-title" className={`${section} scroll-mt-20`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={eyebrow}>02 · Patterns</p>
              <h2 id="patterns-title" className={`${h2} mt-2.5`}>
                One pattern today. <br className="hidden sm:inline" />
                More on the way.
              </h2>
            </div>
            <div className="hidden sm:block">
              <Link href={ALL_PATTERNS_HREF} className={`${btnLg} ${outline}`}>
                See all patterns in the Storybook <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          {/* Desktop and tablet: a grid. */}
          <ul className="mt-7 hidden gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4">
            <li className="flex flex-col rounded-[14px] border border-success/30 bg-success/[0.03] p-4 sm:col-span-2 lg:row-span-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{lead.label}</h3>
                <span className={tagAvailable}>Available · {LATEST_RELEASE}</span>
              </div>
              <p className="mt-2 text-sm leading-[1.55] text-muted-foreground">{lead.blurb}</p>
              <div className="mt-auto flex gap-2 pt-[18px]">
                <Link href={STORYBOOK_HREF} className={`${btnSm} ${dark}`}>
                  Open in Storybook
                </Link>
                <CopyInstall className={`${btnSm} ${outline}`} />
              </div>
            </li>
            {grid.map((p) => (
              <li key={p.slug}>
                <Link href={`/components/${p.slug}`} className={`block h-full rounded-[14px] border border-border/70 bg-muted/20 p-4 hover:border-border hover:bg-muted/50 ${focusRing}`}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[14px] font-semibold">{p.label}</span>
                    <span className={tagUpcoming}>Upcoming</span>
                  </span>
                  {p.blurb && <span className="mt-1.5 block text-[13px] text-muted-foreground">{p.blurb}</span>}
                </Link>
              </li>
            ))}
            {gridRest.length > 0 && (
              <li>
                <Link href={ALL_PATTERNS_HREF} className={`block h-full rounded-[14px] border border-border/70 bg-muted/20 p-4 hover:border-border hover:bg-muted/50 ${focusRing}`}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[14px] font-semibold">+{gridRest.length} more</span>
                    <span className={tagUpcoming}>Upcoming</span>
                  </span>
                  <span className="mt-1.5 block text-[12.5px] text-muted-foreground">{gridRest.map((p) => p.label).join(", ")}</span>
                </Link>
              </li>
            )}
            {plannedPatterns.map((p) => (
              <li key={p.title} className="flex items-start justify-between gap-2 rounded-[14px] border border-dashed border-border p-4 text-[14px] text-muted-foreground">
                {p.title}
                <span className={tagPlanned}>Planned</span>
              </li>
            ))}
          </ul>

          {/* Phone: a list, as on board 13b. */}
          <div className="mt-5 sm:hidden">
            <div className="rounded-[14px] border border-success/30 bg-success/[0.03] p-3.5">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-semibold">{lead.label}</h3>
                <span className={tagAvailable}>Available · {LATEST_RELEASE}</span>
              </div>
              <p className="mb-3 mt-1.5 text-sm text-muted-foreground">Evidence, a way to narrow it, and a receipt.</p>
              <Link href={STORYBOOK_HREF} className={`${btnLg} ${dark}`}>
                Open in Storybook
              </Link>
            </div>
            <ul className="mt-2.5 grid gap-2">
              {tabs.map((p) => (
                <li key={p.slug}>
                  <Link href={`/components/${p.slug}`} className={`flex min-h-11 items-center justify-between rounded-xl border border-border/70 px-3.5 py-3 text-[14.5px] ${focusRing}`}>
                    {p.label}
                    <span className={tagUpcoming}>Upcoming</span>
                  </Link>
                </li>
              ))}
              {tabsRest > 0 && (
                <li>
                  <Link href={ALL_PATTERNS_HREF} className={`flex min-h-11 items-center justify-between rounded-xl border border-border/70 px-3.5 py-3 text-[14.5px] ${focusRing}`}>
                    +{tabsRest} more upcoming
                    <span aria-hidden className="text-muted-foreground">
                      ›
                    </span>
                  </Link>
                </li>
              )}
              <li>
                <Link href={ALL_PATTERNS_HREF} className={`flex min-h-11 items-center justify-between rounded-xl border border-dashed border-border px-3.5 py-3 text-[14.5px] text-muted-foreground ${focusRing}`}>
                  {plannedPatterns.length} planned
                  <span aria-hidden>›</span>
                </Link>
              </li>
            </ul>
            <Link href={ALL_PATTERNS_HREF} className={`${btnLg} ${outline} mt-3.5`}>
              See all patterns
            </Link>
          </div>

          <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
            <span className={tagAvailable}>Available</span> install today · <span className={tagUpcoming}>Upcoming</span> built, preview in the Storybook, not released ·{" "}
            <span className={tagPlanned}>Planned</span> on the roadmap, not built
          </p>
        </section>

        <section aria-labelledby="built-title" className={section}>
          <p className={eyebrow}>03 · Built in</p>
          <h2 id="built-title" className="sr-only">
            Built in
          </h2>
          <ul className="mt-4 grid gap-6 text-sm leading-[1.55] sm:grid-cols-2 lg:grid-cols-4">
            {builtIn.map((b) => (
              <li key={b.title}>
                <h3 className="font-semibold">{b.title}</h3>
                <p className="mt-1 text-muted-foreground">{b.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cta-title" className={`${section} text-center sm:py-16`}>
          <h2 id="cta-title" className={h2}>
            Start with {lead.label}.
          </h2>
          <p className="mx-auto mt-3 max-w-[520px] text-base text-muted-foreground">Open the Storybook to try every state, then copy the card into your app.</p>
          <div className="mt-6 grid gap-2 sm:flex sm:justify-center sm:gap-2.5">
            <Link href={STORYBOOK_HREF} className={`${btnLg} ${dark}`}>
              Open the Storybook
            </Link>
            <Link href={ALL_PATTERNS_HREF} className={`${btnLg} ${outline}`}>
              Browse all patterns
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function Skeleton({ w, first }: { w: string; first?: boolean }) {
  return <div className={`h-2.5 rounded-md bg-border/70 ${first ? "" : "mt-3"}`} style={{ width: w }} />;
}
