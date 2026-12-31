import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { BuiltIn } from "@/components/landing/BuiltIn";
import { CopyInstall } from "@/components/landing/CopyInstall";
import { HeroLoop } from "@/components/landing/HeroLoop";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import { ALL_PATTERNS_HREF, INSTALL_COMMAND, lead, PATTERNS_HREF, plannedPatterns, upcomingPatterns } from "@/components/landing/content";
import { btnLg, btnSm, dark, eyebrow, focusRing, h2, outline, primary, tagAvailable, tagNew, tagPlanned, tagUpcoming } from "@/components/landing/ui";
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

const steps = [
  { n: "01", title: "Review", body: "See the evidence before you say yes.", color: "text-danger" },
  { n: "02", title: "Refine", body: "Narrow it into a new revision.", color: "text-primary-text" },
  { n: "03", title: "Verify", body: "Get a receipt of what really ran.", color: "text-success" },
];

/** Upcoming patterns shown by name in the phone list and the grid; the rest are counted. */
const LIST = 4;
const GRID = 7;

export default function Home() {
  const list = upcomingPatterns.slice(0, LIST);
  const listRest = upcomingPatterns.length - list.length;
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
            href={PATTERNS_HREF}
            className={`inline-flex h-[30px] items-center gap-2 rounded-full border border-border bg-background pl-1.5 pr-3 text-[13px] hover:bg-foreground/[0.03] ${focusRing}`}
          >
            <span className={tagNew}>New</span>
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
            <Link href={PATTERNS_HREF} className={`${btnLg} ${dark}`}>
              Browse patterns
            </Link>
          </div>
          <p className="mt-4 hidden font-mono text-[12.5px] text-muted-foreground sm:block">
            <span className="sr-only">Install with the shadcn CLI: </span>
            <code className="select-all">{INSTALL_COMMAND}</code>
          </p>
        </div>
      </section>

      {/* Preview band: the real card in a helpdesk, with a dark caption bar under it. */}
      <section aria-labelledby="preview-title" className="border-b border-border/60 bg-muted/60 pb-6">
        <h2 id="preview-title" className="sr-only">
          The {lead.label} card in a helpdesk
        </h2>
        <div className="relative mx-auto max-w-[1088px] px-3.5 pt-4 sm:px-6 sm:pt-10">
          <HeroLoop />

          <div className="mx-auto mt-4 hidden w-[min(720px,100%)] items-center gap-3.5 rounded-[14px] bg-foreground py-3 pl-4 pr-3.5 text-background shadow-[0_16px_40px_-16px_rgba(0,0,0,0.5)] sm:flex">
            <Logo size={22} mono className="shrink-0" />
            <div className="text-[13px] leading-[1.4]">
              <p className="font-semibold">
                {lead.label} · available in {LATEST_RELEASE}
              </p>
              <p className="text-background/75">A real preview. Try blocked, editing, revision, running and receipt in Patterns.</p>
            </div>
            <Link href={PATTERNS_HREF} className={`${btnSm} ml-auto shrink-0 border-background bg-background text-foreground hover:bg-background/90 focus-visible:outline-background`}>
              Try it in Patterns
            </Link>
          </div>
        </div>
      </section>

      <div className={wrap}>
        <section aria-labelledby="does-title" className={`${section} border-t-0 sm:pt-[68px]`}>
          <p data-reveal className={eyebrow}>01 · What the card does</p>
          <h2 data-reveal id="does-title" className={`${h2} mt-2.5`}>
            Consent people can trust, <br className="hidden sm:inline" />
            not another Approve button.
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {does.map((d) => (
              <li data-reveal key={d.kicker} className="rounded-[14px] border border-border/70 bg-background p-4">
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
          <div data-reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={eyebrow}>02 · Patterns</p>
              <h2 id="patterns-title" className={`${h2} mt-2.5`}>
                One pattern today. <br className="hidden sm:inline" />
                More on the way.
              </h2>
            </div>
            <div className="hidden sm:block">
              <Link href={ALL_PATTERNS_HREF} className={`${btnLg} ${outline}`}>
                See all patterns <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          {/* Desktop and tablet: a grid. */}
          <ul className="mt-7 hidden gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4">
            <li data-reveal className="flex flex-col rounded-[14px] border border-success/30 bg-success/[0.03] p-4 sm:col-span-2 lg:row-span-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{lead.label}</h3>
                <span className={tagAvailable}>Available · {LATEST_RELEASE}</span>
              </div>
              <p className="mt-2 text-sm leading-[1.55] text-muted-foreground">{lead.blurb}</p>
              <div className="mt-auto flex gap-2 pt-[18px]">
                <Link href={PATTERNS_HREF} className={`${btnSm} ${dark}`}>
                  Open in Patterns
                </Link>
                <CopyInstall className={`${btnSm} ${outline}`} />
              </div>
            </li>
            {grid.map((p) => (
              <li data-reveal key={p.slug}>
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
              <li data-reveal>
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
              <li data-reveal key={p.title} className="flex items-start justify-between gap-2 rounded-[14px] border border-dashed border-border p-4 text-[14px] text-muted-foreground">
                {p.title}
                <span className={tagPlanned}>Planned</span>
              </li>
            ))}
          </ul>

          {/* Phone: a list, as on board 13b. */}
          <div className="mt-5 sm:hidden">
            <div data-reveal className="rounded-[14px] border border-success/30 bg-success/[0.03] p-3.5">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-semibold">{lead.label}</h3>
                <span className={tagAvailable}>Available · {LATEST_RELEASE}</span>
              </div>
              <p className="mb-3 mt-1.5 text-sm text-muted-foreground">Evidence, a way to narrow it, and a receipt.</p>
              <Link href={PATTERNS_HREF} className={`${btnLg} ${dark}`}>
                Open in Patterns
              </Link>
            </div>
            <ul className="mt-2.5 grid gap-2">
              {list.map((p) => (
                <li data-reveal key={p.slug}>
                  <Link href={`/components/${p.slug}`} className={`flex min-h-11 items-center justify-between rounded-xl border border-border/70 px-3.5 py-3 text-[14.5px] ${focusRing}`}>
                    {p.label}
                    <span className={tagUpcoming}>Upcoming</span>
                  </Link>
                </li>
              ))}
              {listRest > 0 && (
                <li>
                  <Link href={ALL_PATTERNS_HREF} className={`flex min-h-11 items-center justify-between rounded-xl border border-border/70 px-3.5 py-3 text-[14.5px] ${focusRing}`}>
                    +{listRest} more upcoming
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
            <span className={tagAvailable}>Available</span> install today · <span className={tagUpcoming}>Upcoming</span> built, preview in Patterns, not released ·{" "}
            <span className={tagPlanned}>Planned</span> on the roadmap, not built
          </p>
        </section>

        <section aria-labelledby="built-title" className={section}>
          <p data-reveal className={eyebrow}>03 · Built in</p>
          <h2 data-reveal id="built-title" className={`${h2} mt-2.5`}>
            Built in, not bolted on.
          </h2>
          <p data-reveal className="mt-3 max-w-[560px] text-base text-muted-foreground">
            The parts every approval card needs, already handled in each component.
          </p>
          <BuiltIn />
        </section>
      </div>

      {/* CTA: full width, white with a dot grid and a soft brand glow, so it does not read as another bento tile. */}
      <section
        aria-labelledby="cta-title"
        className="border-t border-border/60 bg-background bg-[radial-gradient(60%_90%_at_85%_110%,rgba(37,99,235,.22)_0%,rgba(37,99,235,.08)_45%,rgba(37,99,235,0)_75%),radial-gradient(40%_60%_at_100%_0%,rgba(99,102,241,.10)_0%,rgba(99,102,241,0)_70%),radial-gradient(rgba(17,17,19,.07)_1px,transparent_1.2px)] bg-[size:auto,auto,18px_18px]"
      >
        <div className="mx-auto grid max-w-[1120px] items-center gap-10 px-5 py-14 sm:px-10 sm:py-[72px] lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:px-14">
          <div>
            <h2 data-reveal id="cta-title" className="text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">
              Start with {lead.label}.
            </h2>
            <p data-reveal className="mt-3.5 max-w-[440px] text-base leading-[1.55] text-muted-foreground">
              Try every state in Patterns, then copy the card into your app.
            </p>
            <div data-reveal className="mt-6 grid gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              <Link href={PATTERNS_HREF} className={`${btnLg} ${primary}`}>
                Browse patterns
              </Link>
              <Link href={`${PATTERNS_HREF}#sb-guidance`} className={`${btnLg} ${outline}`}>
                Read the guidance
              </Link>
            </div>
          </div>
          <div data-reveal className="relative rounded-[18px] border border-border/70 bg-background p-3.5 shadow-[0_1px_2px_rgba(16,16,20,.04),0_24px_48px_-24px_rgba(16,16,20,.22)]">
            <span aria-hidden className="absolute bottom-11 left-[41px] top-11 w-px bg-border/80" />
            <ol>
              {steps.map((st) => (
                <li key={st.n} className="cta-step relative flex items-start gap-3.5 rounded-xl p-3">
                  <span aria-hidden className={`cta-dot relative grid size-[30px] shrink-0 place-items-center rounded-full border border-current bg-background font-mono text-[11px] font-semibold ${st.color}`}>
                    {st.n}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{st.title}</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{st.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <ScrollReveal />
    </main>
  );
}
