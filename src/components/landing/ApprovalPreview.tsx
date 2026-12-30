"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApprovalStep, type ApprovalDecision, type ApprovalExecution, type ApprovalRequest } from "@/registry/approval-step/approval-step";
import { focusRing } from "./ui";

/*
 * The real ApprovalStep, trimmed for the landing: a $300 refund that policy blocks, with "Change to $200"
 * as the way forward. Every visible button works: narrow it, approve the new revision, watch the receipt.
 */

const amountCheck = (v: string) => {
  const n = Number(v);
  if (!v.trim() || Number.isNaN(n) || n <= 0) return { tone: "block" as const, text: "Enter an amount above $0." };
  if (n > 300) return { tone: "block" as const, text: "More than Dana paid ($300.00)." };
  if (n > 200) return { tone: "block" as const, text: "Still above the $200 policy limit." };
  return { tone: "ok" as const, text: "Within the $200 policy limit." };
};

const first: ApprovalRequest = {
  id: "REQ-7781",
  revision: 1,
  title: "Refund $300.00 to Dana Ortiz",
  actionLabel: "Refund $300",
  requester: "Support agent",
  reason: "Lamp arrived broken. You asked me to settle damage claims.",
  risk: "medium",
  fields: [
    { name: "amount", label: "Amount", value: "$300.00 USD", editable: { draft: "300.00", inputMode: "decimal", check: amountCheck } },
    { name: "to", label: "Refund to", value: "Visa •••• 4417" },
  ],
  evidence: [
    {
      tone: "block",
      title: "Over your $200 limit",
      text: "Refund policy v4 §2.1: up to $200 per order.",
      source: "Refund policy v4",
      checkedAt: "10:42",
    },
  ],
  blocked: "it is above the $200 policy limit, and approval can't override policy.",
  alternatives: [{ label: "Change to $200", draft: { amount: "200.00" } }],
};

type Run = { request: ApprovalRequest; decision: ApprovalDecision; execution?: ApprovalExecution; decidedBy?: { name: string; at: string; note?: string }; statusNote?: string };

const money = (v: string) => `$${Number(v).toFixed(2)}`;

export function ApprovalPreview() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const [run, setRun] = useState<Run>({ request: first, decision: "pending" });
  const r = run.request;
  const touched = r.revision > 1 || run.decision !== "pending";
  // Bumped on reset so the card starts fresh (closes any open editor).
  const [gen, setGen] = useState(0);

  // The reset button unmounts itself, so focus goes back to the preview instead of falling to the page.
  const wrapRef = useRef<HTMLDivElement>(null);
  const reset = () => {
    clear();
    setRun({ request: first, decision: "pending" });
    setGen((g) => g + 1);
    wrapRef.current?.focus();
  };

  return (
    <div ref={wrapRef} tabIndex={-1} className="w-full rounded-[14px] outline-none">
      <ApprovalStep
        key={`${r.id}-${gen}`}
        request={r}
        decision={run.decision}
        execution={run.execution}
        decidedBy={run.decidedBy}
        statusNote={run.statusNote}
        className="sm:shadow-[0_1px_2px_rgba(16,16,20,0.04),0_18px_40px_-18px_rgba(16,16,20,0.22)]"
        reviewers={run.decision === "routed" ? [{ name: "Morgan Lee", role: "support manager", status: "not-opened" }] : undefined}
        onRoute={r.revision === 1 ? () => setRun((x) => ({ ...x, decision: "routed", statusNote: "Sent to Morgan Lee with the policy attached. Dana is still waiting." })) : undefined}
        routeLabel="Send to a manager"
        onWithdraw={reset}
        onRevise={({ values }) => {
          const amount = money(values.amount);
          setRun({
            decision: "pending",
            request: {
              ...first,
              revision: r.revision + 1,
              title: `Refund ${amount} to Dana Ortiz`,
              actionLabel: `Refund ${amount.replace(".00", "")}`,
              fields: [
                { name: "amount", label: "Amount", before: "$300.00", value: `${amount} USD` },
                { name: "to", label: "Refund to", value: "Visa •••• 4417" },
              ],
              evidence: [{ tone: "ok", title: "Within policy", text: "Refund policy v4 §2.1 · limit $200", checkedAt: "10:46" }],
              blocked: undefined,
              alternatives: undefined,
              previous: { revision: r.revision, summary: "$300 refund", status: "replaced" },
            },
          });
        }}
        onApprove={() => {
          const by = { name: "you", at: "10:47" };
          setRun((x) => ({ ...x, decision: "submitting" }));
          later(500, () => setRun((x) => ({ ...x, decision: "approved", decidedBy: by, execution: { status: "queued", cancellable: true, message: "The refund has not been sent yet." } })));
          later(1700, () => setRun((x) => ({ ...x, execution: { status: "running", progress: { label: "Sending to Visa •••• 4417…", step: 2, of: 3 } } })));
          later(2900, () =>
            setRun((x) => ({
              ...x,
              execution: { status: "done", message: "Refund sent at 10:47:12", facts: ["Processor ref RF-20931", "Refund email sent to Dana"], undo: "Can't be undone." },
            })),
          );
        }}
        onCancel={() => {
          clear();
          setRun((x) => ({ ...x, decision: "approved", execution: { status: "cancelled", message: "Cancelled before it was sent. No money moved." } }));
        }}
        onReject={() => setRun((x) => ({ ...x, decision: "rejected", decidedBy: { name: "you", at: "10:47" } }))}
      />
      {touched && (
        <div className="mt-2 text-right">
          <button type="button" onClick={reset} className={`rounded px-1 text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground ${focusRing}`}>
            Reset the preview
          </button>
        </div>
      )}
    </div>
  );
}
