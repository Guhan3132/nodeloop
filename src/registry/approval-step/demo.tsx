"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DemoFrame } from "@/components/DemoFrame";
import type { Scenario } from "@/lib/simulator/types";
import { ApprovalStep, type ApprovalDecision, type ApprovalExecution, type ApprovalRequest } from "./approval-step";

const scenarios: Scenario[] = [
  { id: "refund", label: "Refund over the limit", hint: "Policy blocks $300. Change it to $200, review the new revision, then see the real outcome.", script: [] },
  { id: "email", label: "Email, wrong recipient", hint: "The evidence flags a new external address. Edit it before you send.", script: [] },
  { id: "booking", label: "Booking, price changes", hint: "Approve, and the quote moves while you wait. The old approval is not used.", script: [] },
];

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

type Run = { request: ApprovalRequest; decision: ApprovalDecision; execution?: ApprovalExecution; decidedBy?: { name: string; at: string; note?: string }; statusNote?: string };

function Agent({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-[15px] text-foreground">{children}</p>;
}

/* Refund: blocked by policy, narrowed to $200, authorised, verified */

const money = (v: string) => `$${Number(v).toFixed(2)}`;
const amountCheck = (v: string) => {
  const n = Number(v);
  if (!v.trim() || Number.isNaN(n) || n <= 0) return { tone: "block" as const, text: "Enter an amount above $0." };
  if (n > 300) return { tone: "block" as const, text: "More than Dana paid ($300.00)." };
  if (n > 200) return { tone: "block" as const, text: "Still above the $200 policy limit." };
  return { tone: "ok" as const, text: "Within the $200 policy limit." };
};

const refund1: ApprovalRequest = {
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
          Refund policy v4, §2.1: support can refund up to <b>$200</b> per order without a manager.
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

function RefundDemo() {
  const { later, clear } = useLater();
  const [run, setRun] = useState<Run>({ request: refund1, decision: "pending" });
  const [after, setAfter] = useState<string>();
  const r = run.request;

  return (
    <div>
      <Agent>Dana&apos;s lamp arrived broken. I&apos;d like to refund the full $300.</Agent>
      <ApprovalStep
        key={r.id}
        request={r}
        decision={run.decision}
        execution={run.execution}
        decidedBy={run.decidedBy}
        statusNote={run.statusNote}
        reviewers={run.decision === "routed" ? [{ name: "Morgan Lee", role: "support manager", status: "not-opened" }] : undefined}
        onRoute={r.revision === 1 ? () => setRun((x) => ({ ...x, decision: "routed", statusNote: "Sent to Morgan Lee with the policy and order attached. Dana is still waiting." })) : undefined}
        routeLabel="Send to a manager"
        onWithdraw={() => setRun({ request: refund1, decision: "pending" })}
        onRevise={({ values, note }) => {
          const amount = money(values.amount);
          setRun({
            decision: "pending",
            request: {
              ...refund1,
              revision: r.revision + 1,
              title: `Refund ${amount} to Dana Ortiz`,
              actionLabel: `Refund ${amount.replace(".00", "")}`,
              fields: [
                { name: "amount", label: "Amount", before: "$300.00", value: `${amount} USD` },
                ...(note ? [{ name: "note", label: "Your note", value: note }] : []),
              ],
              unchanged: "Unchanged: Visa •••• 4417, order #48213, reason.",
              evidence: [{ tone: "ok", title: "Within policy", text: "Refund policy v4, §2.1 · limit $200", checkedAt: "10:46" }],
              impact: [`${amount} leaves the store account. It can't be pulled back once sent.`, "One refund only. This does not allow future refunds."],
              blocked: undefined,
              alternatives: undefined,
              previous: { revision: r.revision, summary: "$300 refund", status: "replaced" },
            },
          });
        }}
        onApprove={() => {
          const amount = r.title.split(" ")[1];
          const by = { name: "Alex Kim (you)", at: "10:47", note: "revised from $300 (policy limit)" };
          setRun((x) => ({ ...x, decision: "submitting" }));
          later(500, () => setRun((x) => ({ ...x, decision: "approved", decidedBy: by, execution: { status: "queued", cancellable: true, message: "The refund has not been sent yet." } })));
          later(1900, () => setRun((x) => ({ ...x, execution: { status: "running", progress: { label: "Sending to Visa •••• 4417…", step: 2, of: 3 } } })));
          later(3300, () => {
            setRun((x) => ({
              ...x,
              execution: { status: "done", message: "Refund sent at 10:47:12", facts: ["Processor ref RF-20931", "Refund email sent to Dana"], undo: "Can't be undone. Reversing it would mean charging the customer again." },
            }));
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

/* Email: the evidence flags a new external address */

const knownAddress = "priya@northwind.example";
const email1: ApprovalRequest = {
  id: "REQ-7790",
  revision: 1,
  title: "Send email to Priya Raman (external)",
  actionLabel: "Send email",
  requester: "Inbox agent",
  reason: "You asked me to send Northwind the signed quote before Friday's call.",
  risk: "medium",
  fields: [
    {
      name: "to",
      label: "To",
      value: "priya.raman@northwind-supply.example",
      flag: "New external address",
      editable: { inputMode: "email", check: (v) => (v.trim() === knownAddress ? { tone: "ok", text: "You've emailed this address before." } : undefined) },
    },
    { name: "cc", label: "Cc", value: "sam@yourco.example" },
    { name: "subject", label: "Subject", value: "Signed quote Q-2291", editable: {} },
  ],
  body: { label: "Message (full text)", text: "Hi Priya,\n\nAttached is the signed quote Q-2291 for 400 units. Happy to go through it on Friday.\n\nBest,\nAlex" },
  attachments: [{ name: "Q-2291-signed.pdf", size: "182 KB" }],
  evidence: [
    {
      tone: "warn",
      title: "Check the recipient",
      text: (
        <>
          Your earlier emails to Northwind went to <b>{knownAddress}</b>. This address is new to you.
        </>
      ),
      source: "Your Sent folder",
      checkedAt: "09:12",
    },
  ],
  impact: ["Priya and Sam receive the quote and the signed PDF.", "Sent mail can't be recalled."],
};

function EmailDemo() {
  const { later } = useLater();
  const [run, setRun] = useState<Run>({ request: email1, decision: "pending" });
  const [after, setAfter] = useState<string>();
  const r = run.request;

  return (
    <div>
      <Agent>I drafted the email to Northwind with the signed quote.</Agent>
      <ApprovalStep
        request={r}
        decision={run.decision}
        execution={run.execution}
        decidedBy={run.decidedBy}
        onRevise={({ values }) => {
          const to = values.to.trim();
          const toField = email1.fields![0];
          setRun({
            decision: "pending",
            request: {
              ...email1,
              revision: r.revision + 1,
              fields: [
                { ...toField, value: to, before: to === toField.value ? undefined : String(toField.value), flag: to === knownAddress ? undefined : toField.flag, editable: toField.editable },
                email1.fields![1],
                { ...email1.fields![2], value: values.subject, before: values.subject === email1.fields![2].value ? undefined : String(email1.fields![2].value) },
              ],
              unchanged: "Unchanged: Cc, message text, attachment.",
              evidence: to === knownAddress ? [{ tone: "ok", title: "Known recipient", text: `You have emailed ${knownAddress} before.`, source: "Your Sent folder", checkedAt: "09:14" }] : email1.evidence,
              previous: { revision: r.revision, summary: `draft to ${String(r.fields![0].value)}`, status: "replaced" },
            },
          });
        }}
        onApprove={() => {
          const to = String(r.fields![0].value);
          setRun((x) => ({ ...x, decision: "submitting" }));
          later(500, () => setRun((x) => ({ ...x, decision: "approved", decidedBy: { name: "Alex Kim (you)", at: "09:15", note: r.revision > 1 ? "recipient changed by you" : undefined }, execution: { status: "running", progress: { label: "Sending…", step: 1, of: 1 } } })));
          later(1700, () => {
            setRun((x) => ({ ...x, execution: { status: "done", message: "Delivered 09:15:04", facts: [`To ${to}`, "Message-ID <8c1f…@yourco.example>", "Saved in Sent · 1 attachment"], undo: "Sent mail can't be recalled." } }));
            setAfter("Sent. I'll tell you when Priya replies.");
          });
        }}
        onReject={() => setRun((x) => ({ ...x, decision: "rejected", decidedBy: { name: "you", at: "09:15" } }))}
        onFeedback={() => setAfter("Got it. The draft is saved; nothing was sent.")}
      />
      {after && <p className="mt-3 text-[15px] text-foreground">{after}</p>}
    </div>
  );
}

/* Booking: the quote changes after approval, so it is asked again */

const booking1: ApprovalRequest = {
  id: "REQ-7802",
  revision: 1,
  title: "Book Hotel Alma, Lisbon · 3 nights",
  actionLabel: "Book for €412.00",
  requester: "Travel agent",
  reason: "Cheapest option within 1 km of the venue, as you asked.",
  risk: "medium",
  fields: [
    { name: "dates", label: "Dates", value: "14–17 Jan · 1 double room" },
    { name: "room", label: "Room", value: "3 × €118 = €354.00" },
    { name: "fees", label: "Taxes and fees", value: "€58.00 (city tax €12 included)" },
    { name: "total", label: "Total", value: "€412.00 EUR, charged now" },
    { name: "card", label: "Pay with", value: "Team card •••• 4242" },
    { name: "cancel", label: "Cancellation", value: "Free until 10 Jan, 23:59 Lisbon time. After that, the first night (€118) is kept." },
  ],
  evidence: [{ tone: "info", title: "Quote", text: "From the booking provider. Prices can change until you book.", checkedAt: "14:02" }],
  impact: ["Charges €412.00 to the team card now.", "Cancelling after 10 Jan costs €118."],
  ifNoResponse: "The quote holds until 18:00. After that, nothing is booked.",
};

const booking2: ApprovalRequest = {
  ...booking1,
  revision: 2,
  actionLabel: "Book for €468.00",
  fields: [
    { name: "room", label: "Room", before: "3 × €118", value: "3 × €137 = €411.00" },
    { name: "total", label: "Total", before: "€412.00", value: "€468.00 EUR (+€56.00)" },
    { name: "cancel", label: "Cancellation", before: "Free until 10 Jan", value: "Free until 8 Jan" },
  ],
  unchanged: "Unchanged: dates, room type, card •••• 4242.",
  evidence: [
    { tone: "info", title: "New quote", text: "From the booking provider, fetched again just before booking.", checkedAt: "14:09" },
  ],
  impact: ["Charges €468.00 to the team card now.", "Cancelling after 8 Jan costs €137."],
  previous: {
    revision: 1,
    summary: "€412.00",
    status: "invalidated",
    reason: "The price went up before booking. Nothing was booked or charged.",
    recheckedAt: "14:09, just after you approved",
  },
};

function BookingDemo() {
  const { later } = useLater();
  const [run, setRun] = useState<Run>({ request: booking1, decision: "pending" });
  const [after, setAfter] = useState<string>();
  const r = run.request;
  const request =
    r.revision === 2
      ? { ...r, alternatives: [{ label: "Find a cheaper hotel", onSelect: () => setRun((x) => ({ ...x, decision: "withdrawn", statusNote: "The agent is looking for a cheaper hotel. Nothing was booked." })) }] }
      : r;

  return (
    <div>
      <Agent>Hotel Alma is the best fit for the Lisbon trip. Here is the booking.</Agent>
      <ApprovalStep
        request={request}
        decision={run.decision}
        execution={run.execution}
        decidedBy={run.decidedBy}
        statusNote={run.statusNote}
        onApprove={() => {
          setRun((x) => ({ ...x, decision: "submitting" }));
          if (r.revision === 1) {
            // The agent checks the quote before charging: it moved, so a new revision replaces this one.
            later(900, () => setRun({ request: booking2, decision: "pending" }));
            return;
          }
          later(500, () => setRun((x) => ({ ...x, decision: "approved", decidedBy: { name: "Alex Kim (you)", at: "14:10", note: "approved again at the new price" }, execution: { status: "running", progress: { label: "Booking with Hotel Alma…", step: 1, of: 2 } } })));
          later(1800, () => {
            setRun((x) => ({ ...x, execution: { status: "done", message: "Booked 14:10:21 · €468.00 charged", facts: ["Confirmation ALMA-55K2", "Receipt sent to your inbox"], undo: "Free cancellation until 8 Jan, 23:59." } }));
            setAfter("Booked. The confirmation is in your inbox.");
          });
        }}
        onReject={() => setRun((x) => ({ ...x, decision: "rejected", decidedBy: { name: "you", at: "14:03" } }))}
        onFeedback={() => setAfter("Noted. I won't book this one.")}
      />
      {after && <p className="mt-3 text-[15px] text-foreground">{after}</p>}
    </div>
  );
}

const DEMOS = { refund: RefundDemo, email: EmailDemo, booking: BookingDemo } as const;

export default function Demo() {
  const [id, setId] = useState<keyof typeof DEMOS>("refund");
  const [run, setRun] = useState(0);
  const Current = DEMOS[id];

  return (
    <DemoFrame
      scenarios={scenarios}
      scenarioId={id}
      fit="auto"
      onScenario={(n) => {
        setId(n as keyof typeof DEMOS);
        setRun((x) => x + 1);
      }}
      onReplay={() => setRun((x) => x + 1)}
    >
      <Current key={`${id}-${run}`} />
    </DemoFrame>
  );
}
