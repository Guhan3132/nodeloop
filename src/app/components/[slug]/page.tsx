import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { displayName, firstAvailable, releaseLabel } from "@/components/storybook/names";
import { A11yList, DosDonts, InPractice, PropsTable, Section, SituationTable, Usage, prose } from "@/components/storybook/Sections";
import { TAG_STYLE, tagBase } from "@/components/storybook/styles";
import { ArrivesAtRelease, UpcomingStage } from "@/components/storybook/Upcoming";
import { cn } from "@/lib/cn";
import { depsOf } from "@/lib/prompts";
import { SITE_URL } from "@/lib/site";
import { getPattern, isAvailable, patterns, type Pattern } from "@/registry";
import { stories } from "@/registry/demos";
import { guidance, searchTitles } from "@/registry/guidance";
import { usage } from "@/registry/usage";

export function generateStaticParams() {
  return patterns.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPattern((await params).slug);
  if (!p) return {};
  const url = `/components/${p.slug}`;
  const released = isAvailable(p.slug);
  const name = searchTitles[p.slug] ?? p.title;
  // Upcoming pages are indexed too: their guidance is readable now, and the title and description say they are not released yet.
  const title = released ? name : `${name} (upcoming)`;
  const lead = firstAvailable();
  // "Upcoming" goes first, since search results cut long descriptions at the end.
  const description = released ? p.summary : `Upcoming; design guidance ready now, ${lead ? displayName(lead) : "Approval"} is released. ${p.summary}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: `${title} · Nodeloop`, description, url },
    twitter: { card: "summary_large_image", title: `${title} · Nodeloop`, description },
  };
}

/** The source the registry ships for a pattern: LF line endings and cn from @/lib/utils, as scripts/build-registry.mjs writes it. */
function shippedSource(slug: string) {
  const raw = readFileSync(join(process.cwd(), "src/registry", slug, `${slug}.tsx`), "utf8");
  return raw.replaceAll("\r\n", "\n").replaceAll('"@/lib/cn"', '"@/lib/utils"');
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pattern = getPattern(slug);
  if (!pattern) notFound();
  return isAvailable(slug) ? <Released pattern={pattern} /> : <Upcoming pattern={pattern} />;
}

function Header({ pattern, released }: { pattern: Pattern; released: boolean }) {
  return (
    <div className="px-5 pt-6 sm:px-10 lg:pt-4">
      <nav aria-label="Breadcrumb">
        <p className="mb-2 font-mono text-xs text-muted-foreground">
          {pattern.category} / <span aria-current="page">{displayName(pattern)}</span>
        </p>
      </nav>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em]">{displayName(pattern)}</h1>
        <span className={cn(tagBase, released ? TAG_STYLE.available : TAG_STYLE.upcoming)}>{released ? `Available · ${releaseLabel()}` : "Upcoming"}</span>
      </div>
      <p className="mt-2 max-w-[820px] text-sm leading-normal text-muted-foreground">{pattern.summary}</p>
    </div>
  );
}

function Released({ pattern }: { pattern: Pattern }) {
  const { slug } = pattern;
  const Story = stories[slug];
  const code = shippedSource(slug);
  const [when, ...rest] = guidance[slug] ?? [];
  const extra = slug === "approval-step";
  let n = 0;

  return (
    <main className="pb-16">
      <JsonLd
        data={[
          {
            "@type": "TechArticle",
            headline: pattern.title,
            description: pattern.summary,
            url: `${SITE_URL}/components/${slug}`,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            articleSection: pattern.category,
            license: "https://opensource.org/licenses/MIT",
            author: { "@type": "Organization", name: "Nodeloop", url: SITE_URL },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Patterns", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: pattern.category },
              { "@type": "ListItem", position: 3, name: pattern.title, item: `${SITE_URL}/components/${slug}` },
            ],
          },
        ]}
      />
      <Header pattern={pattern} released />
      <section aria-label="Preview" className="px-5 pb-8 pt-5 sm:px-10">
        {Story ? <Story code={code} /> : null}
      </section>

      <Section n={++n} title="Why it matters">
        <p className={prose}>{pattern.why}</p>
      </Section>
      {when && (
        <Section n={++n} title="When to use it">
          <p className={prose}>{when}</p>
        </Section>
      )}
      {extra && (
        <Section n={++n} title="When to ask, and how">
          <SituationTable />
        </Section>
      )}
      {extra && (
        <Section n={++n} title="In practice" aside={<span className="font-normal text-muted-foreground">The same request, done badly and done well</span>}>
          <InPractice />
        </Section>
      )}
      <Section n={++n} title="Dos and don'ts">
        <DosDonts pattern={pattern} />
      </Section>
      {rest.length > 0 && (
        <Section n={++n} id="guidance" title="UX guidance">
          <div className={prose}>
            {rest.map((p) => (
              <p key={p.slice(0, 40)} className="mb-2.5">
                {p}
              </p>
            ))}
          </div>
        </Section>
      )}
      <Section n={++n} title="Props">
        <PropsTable pattern={pattern} />
      </Section>
      <Section n={++n} title="Accessibility">
        <A11yList items={pattern.a11y} />
      </Section>
      <Section n={++n} title="Usage">
        <Usage install={`npx shadcn@latest add "${SITE_URL}/r/${slug}.json"`} usage={usage[slug]} file="Usage.tsx" />
        <p className="mt-3 text-[12.5px] text-muted-foreground">
          Needs React,{" "}
          {depsOf(code).map((d) => (
            <span key={d}>
              <code className="text-foreground">{d}</code>,{" "}
            </span>
          ))}
          and a <code className="text-foreground">cn</code> helper in <code className="text-foreground">@/lib/utils</code>. For the shorter{" "}
          <code className="text-foreground">@nodeloop/{slug}</code> form, add the registry once, as in{" "}
          <a href="/get-started" className="text-foreground underline underline-offset-2">
            Get started
          </a>
          .
        </p>
      </Section>
    </main>
  );
}

function Upcoming({ pattern }: { pattern: Pattern }) {
  const { slug } = pattern;
  const paragraphs = guidance[slug] ?? [];
  const now = <span className={cn(tagBase, TAG_STYLE.available)}>Readable now</span>;
  let n = 0;
  return (
    <main className="pb-16">
      <JsonLd
        data={[
          {
            "@type": "TechArticle",
            headline: `${pattern.title} (upcoming)`,
            description: pattern.summary,
            url: `${SITE_URL}/components/${slug}`,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            articleSection: pattern.category,
            author: { "@type": "Organization", name: "Nodeloop", url: SITE_URL },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Patterns", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: pattern.category },
              { "@type": "ListItem", position: 3, name: pattern.title, item: `${SITE_URL}/components/${slug}` },
            ],
          },
        ]}
      />
      <Header pattern={pattern} released={false} />
      <section aria-label="Preview" className="px-5 pb-8 pt-5 sm:px-10">
        <UpcomingStage pattern={pattern} />
      </section>
      <Section n={++n} title="Why it matters" aside={now}>
        <p className={prose}>{pattern.why}</p>
      </Section>
      {paragraphs.length > 0 && (
        <Section n={++n} id="guidance" title="UX guidance" aside={now}>
          <div className={prose}>
            {paragraphs.map((p) => (
              <p key={p.slice(0, 40)} className="mb-2.5">
                {p}
              </p>
            ))}
          </div>
        </Section>
      )}
      <Section n={++n} title="Dos and don'ts" aside={now}>
        <DosDonts pattern={pattern} />
      </Section>
      <Section n={++n} title="Accessibility" aside={now}>
        <A11yList items={pattern.a11y} />
      </Section>
      <Section n={++n} title="Live preview, props, code and install" aside={<span className={cn(tagBase, TAG_STYLE.upcoming)}>At release</span>}>
        <ArrivesAtRelease />
      </Section>
    </main>
  );
}
