import type { ReactNode } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { cn } from "@/lib/cn";
import type { Pattern } from "@/registry";
import { CopyButton } from "./Stage";

/** A numbered section under the preview: "01  Why it matters". */
export function Section({ n, title, aside, children, id }: { n: number; title: string; aside?: ReactNode; children: ReactNode; id?: string }) {
  const hid = `sb-${id ?? n}`;
  return (
    <section aria-labelledby={hid} className="border-t border-dashed border-border px-5 py-8 sm:px-10">
      <h2 id={hid} className="mb-3.5 flex flex-wrap items-baseline gap-2.5 text-sm">
        <span className="font-mono text-xs font-normal text-muted-foreground">{String(n).padStart(2, "0")}</span>
        <span className="font-semibold">{title}</span>
        {aside}
      </h2>
      {children}
    </section>
  );
}

export const prose = "max-w-[860px] text-sm leading-[1.65] text-foreground/85";

export function DosDonts({ pattern }: { pattern: Pattern }) {
  const list = (title: string, items: string[], tone: "success" | "danger", mark: string) => (
    <div className={cn("rounded-2xl border px-4 py-3", tone === "success" ? "border-success/30 bg-success/[0.03]" : "border-danger/30 bg-danger/[0.03]")}>
      <h3 className={cn("mb-1 text-[13.5px] font-semibold", tone === "success" ? "text-success" : "text-danger")}>{title}</h3>
      <ul className="text-[13.5px]">
        {items.map((i) => (
          <li key={i} className="flex gap-2 border-b border-border/60 py-[7px] last:border-0">
            <span aria-hidden className={cn("w-3.5 shrink-0 font-bold", tone === "success" ? "text-success" : "text-danger")}>
              {mark}
            </span>
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {list("Do", pattern.dos, "success", "✓")}
      {list("Don't", pattern.donts, "danger", "✕")}
    </div>
  );
}

export function PropsTable({ pattern }: { pattern: Pattern }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[560px] text-left text-[12.5px]">
        <thead className="bg-muted/50 text-xs text-foreground/80">
          <tr>
            <th scope="col" className="w-[200px] px-3 py-2 font-semibold">Prop</th>
            <th scope="col" className="w-[340px] px-3 py-2 font-semibold">Type</th>
            <th scope="col" className="px-3 py-2 font-semibold">What it does</th>
          </tr>
        </thead>
        <tbody>
          {pattern.props.map((r) => (
            <tr key={r.name} className="border-t border-border/70 align-top">
              <td className="px-3 py-2 font-mono text-xs">{r.name}</td>
              <td className="px-3 py-2 font-mono text-[11.5px] text-muted-foreground [overflow-wrap:anywhere]">{r.type}</td>
              <td className="px-3 py-2">{r.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function A11yList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-[18px] text-[13.5px] leading-relaxed text-foreground/85">
      {items.map((a) => (
        <li key={a}>{a}</li>
      ))}
    </ul>
  );
}

export function Usage({ install, usage, file }: { install: string; usage: string; file: string }) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 text-[12.5px]">
        <span className="text-muted-foreground">Install</span>
        <code className="min-w-0 break-all font-mono text-xs">{install}</code>
        <span className="ml-auto">
          <CopyButton text={install} what="install command" />
        </span>
      </div>
      <CodeBlock code={usage} file={file} />
    </div>
  );
}

/** Approval only: when to ask for approval at all, and what the card does in each case. */
const situations: [string, string][] = [
  ["Routine, reversible work already delegated", "Don't ask. Show progress or undo instead."],
  ["Send, publish, buy, transfer, change access", "Ask, with a preview of the exact action."],
  ["Sharing sensitive data or widening access", "Ask; show recipient, data, purpose and how long."],
  ["Hard to undo or destructive", "Offer the safer option first; one deliberate tick."],
  ["Unclear intent or unknown consequences", "Ask the agent to check, not for approval."],
  ["Outside the reviewer's authority or against policy", "Block or route; approval can't override it."],
];

export function SituationTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[480px] text-left text-[13px]">
        <thead className="bg-muted/50 text-xs text-foreground/80">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">Situation</th>
            <th scope="col" className="px-3 py-2 font-semibold">What the card does</th>
          </tr>
        </thead>
        <tbody>
          {situations.map(([s, d], i) => (
            <tr key={s} className="border-t border-border/70">
              <td className="px-3 py-2">{s}</td>
              <td className={cn("px-3 py-2", i === 0 && "text-muted-foreground")}>{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A picture of a button: the bad and good examples are illustrations, so they hold no tab stops. */
function FakeButton({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "primary" | "off" }) {
  return (
    <span
      className={cn(
        "inline-flex h-[30px] items-center rounded-lg border px-2.5 text-[12.5px] font-medium",
        tone === "primary" && "border-primary bg-primary text-primary-foreground",
        tone === "off" && "border-muted bg-muted text-muted-foreground",
        tone === "plain" && "border-border bg-card text-foreground",
      )}
    >
      {children}
    </span>
  );
}

/** Approval only: the same request done badly and done well. */
export function InPractice() {
  const card = "w-full max-w-[420px] rounded-[14px] border border-border bg-card text-[13px] leading-normal shadow-sm";
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <figure className="relative flex justify-center rounded-2xl border border-border bg-muted/60 px-5 pb-5 pt-11">
        <figcaption className="absolute left-4 top-3.5 text-xs font-semibold text-danger">✕ Vague, no evidence, approve first</figcaption>
        <div className={card}>
          <p className="px-3.5 pt-3.5 text-[15px] font-semibold">Approve tool call?</p>
          <p className="px-3.5 pt-0.5 font-mono text-xs text-muted-foreground">refund_customer({`{"amount":300}`})</p>
          <div className="mt-3 flex gap-1.5 border-t border-border/70 px-3.5 py-3">
            <FakeButton tone="primary">Approve</FakeButton>
            <FakeButton>Cancel</FakeButton>
          </div>
        </div>
      </figure>
      <figure className="relative flex justify-center rounded-2xl border border-border bg-muted/60 px-5 pb-5 pt-11">
        <figcaption className="absolute left-4 top-3.5 text-xs font-semibold text-success">✓ The action, the limit, the way forward</figcaption>
        <div className={card}>
          <div className="flex items-center gap-2 px-3.5 pt-3 text-xs">
            <span className="font-semibold text-warning">Needs your approval</span>
            <span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">Rev 1</span>
          </div>
          <p className="px-3.5 pt-1.5 text-[15px] font-semibold">Refund $300.00 to Dana Ortiz</p>
          <div className="mx-3.5 mt-2.5 rounded-[10px] border border-danger/25 bg-danger/5 px-3 py-2">
            <p className="font-semibold text-danger">Over your $200 limit</p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">Policy v4 §2.1 · checked 10:42</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/70 px-3.5 py-3">
            <FakeButton>Reject</FakeButton>
            <span className="ml-auto" />
            <FakeButton tone="off">Refund $300</FakeButton>
            <FakeButton tone="primary">Change to $200</FakeButton>
          </div>
        </div>
      </figure>
    </div>
  );
}
