import Link from "next/link";
import { Accessibility, Activity, Palette } from "lucide-react";
import { Gallery } from "@/components/Gallery";
import { JsonLd } from "@/components/JsonLd";
import { FailureStates } from "@/components/landing/FailureStates";
import { ProductWindow } from "@/components/landing/ProductWindow";
import { categories, LATEST_RELEASE, patterns } from "@/registry";
import { REPO_URL, SITE_URL } from "@/lib/site";

const homeJsonLd = [
  { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Nodeloop", description: "Live, copyable UX patterns for AI agents." },
  {
    "@type": "SoftwareSourceCode",
    "@id": `${SITE_URL}/#source`,
    name: "Nodeloop",
    description: "Open-source React components for AI agent UIs: streaming, trust, approval, planning, chat and input.",
    codeRepository: REPO_URL,
    license: "https://opensource.org/licenses/MIT",
    programmingLanguage: "TypeScript",
    runtimePlatform: "React",
    url: SITE_URL,
  },
];

const features = [
  {
    Icon: Activity,
    title: "Live and breakable",
    body: "Every pattern runs as a simulation with its failure states. Click, stop and retry, then copy the code.",
  },
  {
    Icon: Palette,
    title: "Your brand in one hex",
    body: "Paste a colour and every component re-themes in light and dark, with contrast checked.",
  },
  {
    Icon: Accessibility,
    title: "Accessible by default",
    body: "Automated axe checks run in CI on every pattern. Keyboard, screen reader and reduced motion are covered.",
  },
];

const pill = "inline-flex h-11 items-center justify-center rounded-full px-5 text-[15px] font-medium";
const solid = `${pill} bg-foreground text-background hover:bg-foreground/85`;
const outline = `${pill} border border-border bg-background hover:bg-foreground/5`;

export default function Home() {
  return (
    <main>
      <JsonLd data={homeJsonLd} />

      {/* Hero: centred and short, then a real run in a browser window on a soft horizon of light. */}
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 pt-16 text-center sm:pt-24">
          <a
            href={`${REPO_URL}/blob/main/CHANGELOG.md`}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-background pl-1 pr-3 text-[13px] hover:bg-foreground/5"
          >
            <span className="rounded-full bg-foreground px-2 py-0.5 text-xs text-background">New</span>
            v{LATEST_RELEASE} · {patterns.length} patterns · MIT
            <span aria-hidden className="text-muted-foreground">→</span>
          </a>
          <h1 className="mx-auto mt-7 max-w-3xl text-[40px] font-medium sm:text-[68px] sm:leading-[1.04]">
            The UI patterns your AI agent is <em className="font-normal">missing</em>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[19px] sm:leading-[1.55]">
            Streaming, approval, plans, sources and permissions as copy-paste React components. Live in the browser, with every failure state.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link href="/get-started" className={solid}>
              Get started
            </Link>
            <Link href="#patterns" className={outline}>
              Browse {patterns.length} patterns
            </Link>
          </div>
          <p className="mx-auto mt-5 hidden max-w-full truncate font-mono text-[13px] text-muted-foreground sm:block">
            npx shadcn@latest add &quot;{SITE_URL}/r/approval-step.json&quot;
          </p>
        </div>

        <div className="relative mt-14 px-4 sm:mt-16 sm:px-5">
          <div
            aria-hidden
            className="absolute inset-x-0 top-24 -z-10 h-[520px] bg-[radial-gradient(60%_70%_at_50%_100%,color-mix(in_oklab,var(--primary)_18%,transparent)_0%,color-mix(in_oklab,var(--primary)_7%,transparent)_45%,transparent_75%)]"
          />
          <div className="mx-auto max-w-5xl">
            <ProductWindow />
          </div>
        </div>
      </section>

      {/* Three quiet columns, no cards. */}
      <section aria-label="Why Nodeloop" className="mx-auto max-w-6xl px-5 pt-28">
        <div className="grid gap-12 md:grid-cols-3">
          {features.map(({ Icon, title, body }) => (
            <div key={title}>
              <span className="flex size-9 items-center justify-center rounded-lg border border-border">
                <Icon size={18} strokeWidth={1.6} aria-hidden />
              </span>
              <h3 className="mt-4 text-[17px] font-medium">{title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="failure-states" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-32 text-center">
        <p className="text-sm font-medium text-primary">Failure states included</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-medium sm:text-[40px] sm:leading-[1.12]">See how it behaves when things go wrong</h2>
        <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
          Each pattern ships with scripted scenarios, so you design the bad path before your users find it.
        </p>
        <div className="mt-9">
          <FailureStates />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 pt-32">
        <p className="text-sm font-medium text-primary">{patterns.length} patterns</p>
        <h2 className="mt-3 text-3xl font-medium sm:text-[40px] sm:leading-[1.12]">Respond, trust, act and control</h2>
      </div>
      <div className="pt-10">
        <Gallery patterns={patterns} categories={categories} />
      </div>

      <section className="mx-auto max-w-6xl px-5 pb-28 pt-16 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-medium sm:text-[52px] sm:leading-[1.08]">
          Build the agent screen users <em className="font-normal">trust</em>
        </h2>
        <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link href="/get-started" className={solid}>
            Get started
          </Link>
          <Link href="/playground" className={outline}>
            Open the Playground
          </Link>
        </div>
      </section>
    </main>
  );
}
