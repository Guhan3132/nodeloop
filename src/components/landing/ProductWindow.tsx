"use client";

import Link from "next/link";
import { useState } from "react";
import { ApprovalStep } from "@/registry/approval-step/approval-step";
import { ToolTimeline, type ToolStep } from "@/registry/tool-timeline/tool-timeline";

const steps: ToolStep[] = [
  { id: "s1", name: "search_venues", args: '{ city: "Lisbon", people: 8 }', status: "failed", summary: "Venue API timed out after 10s" },
  { id: "s2", name: "search_venues", args: '{ source: "backup" }', status: "ok", summary: "Found 9 venues using the backup source" },
  { id: "s3", name: "estimate_cost", args: '{ venue: "Casa Alfama" }', status: "ok", summary: "Total $2,640 for 2 nights, under budget" },
];

const inRun = ["Plan", "Tool-call timeline", "Approval step", "Confidence badge", "Citations"];

/**
 * The hero's product shot: a browser window with a real run inside it, built from the registry
 * components themselves. The approval at the end works, so the first thing a visitor can do is decide.
 */
export function ProductWindow() {
  const [state, setState] = useState<"pending" | "approved" | "rejected">("pending");

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_60px_-30px_rgba(0,0,0,0.28)]">
      <div className="flex h-10 items-center gap-1.5 border-b border-border bg-muted/40 px-3.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="mx-auto font-mono text-xs text-muted-foreground">nodeloop.vercel.app/playground</span>
      </div>
      <div className="grid md:grid-cols-[208px_1fr]">
        <aside className="hidden border-r border-border bg-muted/20 p-3 text-[13px] md:block">
          <p className="px-2 pb-2 text-xs text-muted-foreground">Patterns in this run</p>
          <ul>
            {inRun.map((name, i) => (
              <li key={name} className={i === 0 ? "rounded-md bg-foreground/5 px-2 py-1.5" : "px-2 py-1.5 text-foreground/80"}>
                {name}
              </li>
            ))}
          </ul>
        </aside>
        <div className="space-y-4 p-5 text-left sm:p-8">
          <div className="flex justify-end">
            <p className="max-w-[85%] rounded-2xl bg-muted px-3.5 py-2.5 text-sm">Plan a team offsite for 8 people under $3k.</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <ToolTimeline steps={steps} />
          </div>
          <p className="text-[15px]">Casa Alfama fits at $2,640 all in. I need your approval to book it.</p>
          <ApprovalStep
            request={{
              id: "book",
              revision: 1,
              title: "Book Casa Alfama for 8",
              actionLabel: "Book for $2,640",
              risk: "medium",
              fields: [
                { name: "dates", label: "Dates", value: "2 nights, 14 to 16 Nov" },
                { name: "guests", label: "Guests", value: "8" },
                { name: "total", label: "Total", value: "$2,640.00, team card •••• 4242" },
              ],
              evidence: [{ tone: "ok", title: "Under budget", text: "$360 below your $3,000 limit.", checkedAt: "just now" }],
            }}
            decision={state}
            decidedBy={state !== "pending" ? { name: "you", at: "just now" } : undefined}
            execution={state === "approved" ? { status: "done", message: "Booked · confirmation CA-2291", facts: ["$2,640.00 charged"] } : undefined}
            onApprove={() => setState("approved")}
            onReject={() => setState("rejected")}
          />
          {state !== "pending" && (
            <p className="text-sm text-muted-foreground">
              {state === "approved" ? "Booked. " : "Nothing was booked. "}
              <button type="button" onClick={() => setState("pending")} className="underline underline-offset-4 hover:text-foreground">
                Reset
              </button>{" "}
              or{" "}
              <Link href="/playground" className="underline underline-offset-4 hover:text-foreground">
                run the full chat
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
