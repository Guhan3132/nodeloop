"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Stage, type StageTab } from "@/components/storybook/Stage";
import { ApprovalStep, type ApprovalDecision, type ApprovalExecution, type ApprovalRequest } from "./approval-step";

/** Timers that are cleared when the demo resets or unmounts. */
function useLater() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  return { later, clear };
}

type DecidedBy = { name: string; at: string; note?: string };
export type Run = { request: ApprovalRequest; decision: ApprovalDecision; execution?: ApprovalExecution; decidedBy?: DecidedBy; statusNote?: string };

/* The refund flow: blocked by policy, narrowed to $200, authorised, verified */

const money = (v: string) => `$${Number(v).toFixed(2)}`;
const amountCheck = (v: string) => {
  const n = Number(v);
  if (!v.trim() || Number.isNaN(n) || n <= 0) return { tone: "block" as const, text: "Enter an amount above $0." };
  if (n > 300) return { tone: "block" as const, text: "More than Dana paid ($300.00)." };
  if (n > 200) return { tone: "block" as const, text: "Still above the $200 policy limit." };
  return { tone: "ok" as const, text: "Within the $200 policy limit." };
};

export const refund1: ApprovalRequest = {
  id: "REQ-7781",
  revision: 1,
  title: "Refund $300.00 to Dana Ortiz",
  actionLabel: "Refund $300",
  requester: "Support agent · Order #48213",
  reason: "Dana reported the lamp arrived broken. You asked me to settle damage claims for this queue.",
  risk: "medium",
  fields: [
    { name: "amount", label: "Amount", value: "$300.00 USD", editable: { draft: "300.00", inputMode: "decimal", check: amountCheck } },
    { name: "to", label: "Refund to", value: "Visa •••• 4417 (original payment)" },
    { name: "order", label: "Order", value: "#48213 · paid $300.00 on 2 Dec" },
    { name: "why", label: "Reason", value: "Damaged on arrival" },
  ],
  unchanged: "Unchanged: order status, Dana's account, inventory.",
  evidence: [
    {
      tone: "block",
      title: "Over your limit",
      text: (
        <>
          Refund policy v4, section 2.1: support can refund up to <b>$200</b> per order without a manager.
        </>
      ),
      source: "Refund policy v4",
      checkedAt: "today, 10:42",
    },
  ],
  impact: ["Money leaves the store account. Once sent, it cannot be pulled back.", "Dana gets a refund email from the store."],
  waiting: "Dana is waiting in chat (4 min). The agent told them “I'm checking this with a teammate.” Nothing was promised.",
  ifNoResponse: "No answer by 18:00 and the request expires. Nothing is refunded.",
  blocked: "it is above the $200 policy limit, and approval can't override policy.",
  alternatives: [{ label: "Change to $200", draft: { amount: "200.00" } }],
};

/** A new revision for a reviewed amount, replacing `from`. */
function revise(from: ApprovalRequest, value: string, note = ""): ApprovalRequest {
  const amount = money(value);
  return {
    ...refund1,
    revision: from.revision + 1,
    title: `Refund ${amount} to Dana Ortiz`,
    actionLabel: `Refund ${amount.replace(".00", "")}`,
    fields: [
      { name: "amount", label: "Amount", before: "$300.00", value: `${amount} USD` },
      ...(note ? [{ name: "note", label: "Your note", value: note }] : []),
    ],
    unchanged: "Unchanged: Visa •••• 4417, order #48213, reason.",
    evidence: [{ tone: "ok", title: "Within policy", text: "Refund policy v4, section 2.1 · limit $200", checkedAt: "10:46" }],
    impact: [`${amount} leaves the store account. It can't be pulled back once sent.`, "One refund only. This does not allow future refunds."],
    blocked: undefined,
    alternatives: undefined,
    previous: { revision: from.revision, summary: "$300 refund", status: "replaced" },
  };
}

export const refund2 = revise(refund1, "200.00");

/** Rev 2 with a consequence the agent could not confirm. */
export const refundUnknown: ApprovalRequest = {
  ...refund2,
  uncertain: {
    title: "This may double up with a store credit",
    text: "Payments shows a $40 store credit on order #48213 from 3 Dec. The agent couldn't tell whether it was for the same damage.",
    sources: ["Payments ledger", "Support notes"],
    checkedAt: "10:45",
    acknowledge: "I accept the $200 refund may come on top of the $40 credit",
  },
};

/** Rev 3: approved, but Dana's card changed before the refund ran, so the approval was not used. */
export const refundChanged: ApprovalRequest = {
  ...refund2,
  revision: 3,
  fields: [
    { name: "amount", label: "Amount", value: "$200.00 USD" },
    { name: "to", label: "Refund to", before: "Visa •••• 4417", value: "Visa •••• 9021 (replacement card)" },
  ],
  unchanged: "Unchanged: amount, order #48213, reason.",
  evidence: [{ tone: "info", title: "Card replaced", text: "The card network reports •••• 4417 was replaced by •••• 9021 on 4 Dec.", source: "Card network", checkedAt: "10:48" }],
  previous: {
    revision: 2,
    summary: "$200 refund to Visa •••• 4417",
    status: "invalidated",
    reason: "Dana's card was replaced before the refund ran. Nothing was refunded.",
    recheckedAt: "10:48, just after you approved",
  },
};

const you = (at: string, note?: string): DecidedBy => ({ name: "Alex Kim (you)", at, note });
const sent = (at = "10:47:12"): ApprovalExecution => ({
  status: "done",
  message: `Refund sent at ${at}`,
  facts: ["Processor ref RF-20931", "Refund email sent to Dana"],
  undo: "Can't be undone. Reversing it would mean charging the customer again.",
});

/** The tabs, each the real card in one state of the refund flow. Every state stays live from there. */
export const approvalStates: (StageTab & { run: Run; editing?: boolean })[] = [
  { id: "blocked", label: "Blocked", run: { request: refund1, decision: "pending" } },
  { id: "editing", label: "Editing", run: { request: refund1, decision: "pending" }, editing: true },
  { id: "rev2", label: "Rev 2", run: { request: refund2, decision: "pending" } },
  { id: "unknown", label: "Impact unknown", run: { request: refundUnknown, decision: "pending" } },
  {
    id: "running",
    label: "Running",
    run: { request: refund2, decision: "approved", decidedBy: you("10:47", "revised from $300 (policy limit)"), execution: { status: "running", progress: { label: "Sending to Visa •••• 4417…", step: 2, of: 3 } } },
  },
  { id: "changed", label: "Changed after OK", run: { request: refundChanged, decision: "pending" } },
  { id: "receipt", label: "Receipt", run: { request: refund2, decision: "approved", decidedBy: you("10:47", "revised from $300 (policy limit)"), execution: sent() } },
  { id: "rejected", label: "Rejected", run: { request: refund1, decision: "rejected", decidedBy: { name: "you", at: "10:47" } } },
];

/** The refund flow from any state. The same handlers serve every tab, so each state can be played on. */
export function RefundFlow({ initial, editing }: { initial: Run; editing?: boolean }) {
  const { later, clear } = useLater();
  const [run, setRun] = useState<Run>(initial);
  const [after, setAfter] = useState<string>();
  const r = run.request;

  return (
    <div>
      <ApprovalStep
        request={r}
        decision={run.decision}
        execution={run.execution}
        decidedBy={run.decidedBy}
        statusNote={run.statusNote}
        defaultEditing={editing}
        defaultDrafts={editing ? { amount: "200.00" } : undefined}
        reviewers={run.decision === "routed" ? [{ name: "Morgan Lee", role: "support manager", status: "not-opened" }] : undefined}
        onRoute={r.revision === 1 ? () => setRun((x) => ({ ...x, decision: "routed", statusNote: "Sent to Morgan Lee with the policy and order attached. Dana is still waiting." })) : undefined}
        routeLabel="Send to a manager"
        onWithdraw={() => setRun({ request: refund1, decision: "pending" })}
        onRevise={({ values, note }) => setRun({ decision: "pending", request: revise(r, values.amount, note) })}
        onClarify={() => {
          setRun((x) => ({ ...x, decision: "clarifying" }));
          later(1600, () =>
            setRun({
              decision: "pending",
              request: {
                ...refund2,
                revision: r.revision + 1,
                evidence: [
                  ...(refund2.evidence ?? []),
                  { tone: "ok", title: "Store credit was for shipping", text: "The $40 credit on 3 Dec covered late delivery, not the damage.", source: "Support notes", checkedAt: "10:46" },
                ],
                previous: { revision: r.revision, summary: "$200 refund, impact unconfirmed", status: "replaced" },
              },
            }),
          );
        }}
        onApprove={() => {
          const amount = r.title.split(" ")[1];
          // The changed card was rechecked at 10:48, so approving it happens after that.
          const late = r.previous?.status === "invalidated";
          const by = you(late ? "10:49" : "10:47", late ? "approved again for the replacement card" : r.revision > 1 ? "revised from $300 (policy limit)" : undefined);
          setRun((x) => ({ ...x, decision: "submitting" }));
          later(500, () => setRun((x) => ({ ...x, decision: "approved", decidedBy: by, execution: { status: "queued", cancellable: true, message: "The refund has not been sent yet." } })));
          later(1900, () => setRun((x) => ({ ...x, execution: { status: "running", progress: { label: `Sending to ${String(r.fields?.find((f) => f.name === "to")?.value ?? "Visa •••• 4417").split(" (")[0]}…`, step: 2, of: 3 } } })));
          later(3300, () => {
            setRun((x) => ({ ...x, execution: sent(late ? "10:49:08" : "10:47:12") }));
            setAfter(`Refunded ${amount}. I told Dana and offered a $20 voucher for the rest.`);
          });
        }}
        onCancel={() => {
          // Stop the steps still scheduled, so a cancelled refund can never go on to "sent".
          clear();
          setRun((x) => ({ ...x, decision: "approved", execution: { status: "cancelled", message: "Cancelled before it was sent. No money moved." } }));
          setAfter("Cancelled. Nothing was refunded; Dana is still waiting.");
        }}
        onReject={() => setRun((x) => ({ ...x, decision: "rejected", decidedBy: { name: "you", at: "10:47" } }))}
        onFeedback={() => setAfter("Understood. I'll ask Dana for a photo of the damage first.")}
      />
      {after && <p className="mt-3 text-[15px] text-foreground">{after}</p>}
    </div>
  );
}

/** The Storybook preview for Approval: the refund flow only, one tab per state. */
export function ApprovalStory({ code }: { code: string }) {
  const [tab, setTab] = useState(approvalStates[0].id);
  // Choosing a tab, even the open one, starts that state fresh.
  const [run, setRunKey] = useState(0);
  const state = approvalStates.find((s) => s.id === tab) ?? approvalStates[0];

  return (
    <Stage
      code={code}
      copyWhat="approval-step.tsx"
      tabs={approvalStates}
      tab={tab}
      onTab={(id) => {
        setTab(id);
        setRunKey((n) => n + 1);
      }}
    >
      <RefundFlow key={`${tab}-${run}`} initial={state.run} editing={state.editing} />
    </Stage>
  );
}

export default ApprovalStory;
