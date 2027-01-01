"use client";

import { useState, type ReactNode } from "react";
import {
  ApprovalStep,
  type ApprovalDecision,
  type ApprovalExecution,
  type ApprovalRequest,
  type FieldCheck,
} from "@/registry/approval-step/approval-step";

/*
 * Fixture for the Playwright suite in e2e/. Not linked from anywhere, and page.tsx 404s it in production.
 * Hooks the tests rely on:
 *   [data-theme-block="light" | "dark"]   one wrapper per state and theme (data-testid="<theme>-<state>")
 *   [data-testid="interactive"]           a live card for the keyboard flow (approve, edit, revise)
 *   [data-testid="motion"]                a card with a Remount button, to watch the entry animation
 */

const noop = () => {};

const amountCheck = (v: string): FieldCheck => {
  const n = Number(v);
  if (!v.trim() || Number.isNaN(n) || n <= 0) return { tone: "block", text: "Enter an amount above $0." };
  if (n > 300) return { tone: "block", text: "More than Dana paid ($300.00)." };
  return { tone: "ok", text: "Within what Dana paid." };
};

const money = (v: string) => `$${Number(v).toFixed(2)} USD`;

const base = {
  requester: "Support agent · Order #48213",
  reason: "Dana reported the lamp arrived broken. You asked me to settle damage claims for this queue.",
  unchanged: "Unchanged: order status, Dana's account, inventory.",
  impact: ["Money leaves the store account. Once sent, it cannot be pulled back.", "Dana gets a refund email from the store."],
};

const blocked: ApprovalRequest = {
  ...base,
  id: "REQ-BLOCKED",
  revision: 1,
  title: "Refund $300.00 to Dana Ortiz",
  actionLabel: "Refund $300",
  risk: "medium",
  fields: [
    { name: "amount", label: "Amount", value: "$300.00 USD", editable: { draft: "300.00", inputMode: "decimal", check: amountCheck } },
    { name: "to", label: "Refund to", value: "Visa •••• 4417 (original payment)", sensitive: true },
    { name: "order", label: "Order", value: "#48213 · paid $300.00 on 2 Dec" },
  ],
  evidence: [
    {
      tone: "block",
      title: "Over your limit",
      text: "Refund policy v4, section 2.1: support can refund up to $200 per order without a manager.",
      source: "Refund policy v4",
      checkedAt: "today, 10:42",
    },
  ],
  waiting: "Dana is waiting in chat (4 min). The agent said it is checking with a teammate.",
  ifNoResponse: "No answer by 18:00 and the request expires. Nothing is refunded.",
  blocked: "it is above the $200 policy limit, and approval can't override policy.",
  alternatives: [{ label: "Change to $200", draft: { amount: "200.00" } }],
};

const rev2: ApprovalRequest = {
  ...base,
  id: "REQ-REV2",
  revision: 2,
  title: "Refund $200.00 to Dana Ortiz",
  actionLabel: "Refund $200",
  risk: "medium",
  fields: [
    { name: "amount", label: "Amount", value: "$200.00 USD", before: "$300.00 USD", editable: { draft: "200.00", inputMode: "decimal", check: amountCheck } },
    { name: "to", label: "Refund to", value: "Visa •••• 4417 (original payment)" },
  ],
  evidence: [
    { tone: "ok", title: "Within your limit", text: "Refund policy v4, section 2.1 allows up to $200.", source: "Refund policy v4", checkedAt: "today, 10:44", onOpen: noop, openLabel: "Open policy" },
  ],
  previous: { revision: 1, summary: "Refund $300.00", status: "replaced" },
};

const uncertain: ApprovalRequest = {
  id: "REQ-UNCERTAIN",
  revision: 1,
  title: "Archive 1,204 tickets older than 90 days",
  actionLabel: "Archive 1,204 tickets",
  requester: "Cleanup agent",
  reason: "You asked me to keep the open queue under 500 tickets.",
  risk: "medium",
  fields: [{ name: "count", label: "Tickets", value: "1,204 closed tickets, last update before 1 Oct" }],
  uncertain: {
    title: "Reporting may still read these tickets",
    text: "The weekly SLA report reads closed tickets. The agent couldn't confirm whether archived ones are included.",
    sources: ["SLA report config", "Archive docs"],
    checkedAt: "today, 09:10",
    acknowledge: "I accept that the SLA report may change",
  },
};

const invalidated: ApprovalRequest = {
  id: "REQ-INVALID",
  revision: 2,
  title: "Book Lisbon flight for $612",
  actionLabel: "Book for $612",
  requester: "Travel agent",
  reason: "The fare moved after you approved it, so your approval of $540 wasn't used.",
  risk: "medium",
  fields: [{ name: "price", label: "Price", value: "$612.00", before: "$540.00" }],
  previous: { revision: 1, summary: "Book for $540", status: "invalidated", reason: "The fare rose to $612 before booking.", recheckedAt: "10:51" },
};

/* Each card is a landmark named by its title, so every state gets a request of its own. */
const variant = (r: ApprovalRequest, id: string, title: string): ApprovalRequest => ({ ...r, id, title });
const running = variant(rev2, "REQ-RUN", "Refund $120.00 to Lee Park");
const receipt = variant(rev2, "REQ-DONE", "Refund $200.00 to Sam Ade");
const rejected = variant(blocked, "REQ-REJECTED", "Refund $450.00 to Alex Kim");
const clarifying = variant(uncertain, "REQ-CLARIFY", "Archive 860 tickets older than 120 days");

type State = {
  id: string;
  name: string;
  request: ApprovalRequest;
  decision: ApprovalDecision;
  execution?: ApprovalExecution;
  statusNote?: string;
  extra?: Partial<Parameters<typeof ApprovalStep>[0]>;
};

const decidedBy = { name: "Priya Shah", at: "10:45" };

const STATES: State[] = [
  { id: "blocked", name: "Blocked by policy", request: blocked, decision: "pending", extra: { onRevise: noop } },
  { id: "rev2", name: "Revision 2 with before and after", request: rev2, decision: "pending", extra: { onRevise: noop, onDefer: noop } },
  { id: "uncertain", name: "Impact not confirmed", request: uncertain, decision: "pending", extra: { onClarify: noop } },
  {
    id: "clarifying",
    name: "Checking with the agent",
    request: clarifying,
    decision: "clarifying",
    statusNote: "Does the SLA report include archived tickets?",
    extra: { onClarify: noop, onWithdraw: noop },
  },
  { id: "invalidated", name: "Previous approval invalidated", request: invalidated, decision: "pending" },
  {
    id: "running",
    name: "Approved and running",
    request: running,
    decision: "approved",
    execution: { status: "running", progress: { label: "Sending refund to Visa •••• 4417", step: 1, of: 2 } },
    extra: { decidedBy },
  },
  {
    id: "receipt",
    name: "Receipt with retention",
    request: receipt,
    decision: "approved",
    execution: {
      status: "done",
      message: "Refunded $200.00 to Visa •••• 4417. Reference RF-20931-XK2.",
      facts: ["Dana was emailed at 10:46", "Ledger entry LE-55120"],
      undo: "Can't be undone. A new charge would need Dana's consent.",
    },
    extra: { decidedBy, retention: { label: "Kept for audit under the finance policy", until: "31 Dec 2033" } },
  },
  { id: "rejected", name: "Rejected with feedback", request: rejected, decision: "rejected", extra: { decidedBy, onFeedback: noop } },
];

function Block({ theme, id, children }: { theme: "light" | "dark"; id: string; children: ReactNode }) {
  return (
    <div data-theme-block={theme} data-testid={`${theme}-${id}`} className={`${theme} rounded-2xl bg-background p-3 text-foreground`}>
      <p className="mb-2 text-xs text-muted-foreground">{theme === "light" ? "Light" : "Dark"}</p>
      {children}
    </div>
  );
}

/* The live card: Rev 1 can be approved, edited, or revised into Rev 2 with the new amount. */
function Interactive() {
  const first: ApprovalRequest = {
    ...base,
    id: "REQ-LIVE",
    revision: 1,
    title: "Refund $300.00 to Jordan Reyes",
    actionLabel: "Refund $300",
    risk: "medium",
    fields: [
      { name: "amount", label: "Amount", value: "$300.00 USD", editable: { draft: "300.00", inputMode: "decimal", check: amountCheck } },
      { name: "to", label: "Refund to", value: "Mastercard •••• 2210 (original payment)" },
    ],
  };
  const [request, setRequest] = useState(first);
  const [decision, setDecision] = useState<ApprovalDecision>("pending");
  const [log, setLog] = useState<string[]>([]);

  return (
    <>
    <ApprovalStep
      request={request}
      decision={decision}
      decidedBy={decision === "approved" ? { name: "You", at: "now" } : undefined}
      onApprove={(s) => {
        setLog((l) => [...l, `approve ${s.requestId}#${s.revision}`]);
        setDecision("approved");
      }}
      onReject={() => setDecision("rejected")}
      onRevise={({ values }) => {
        const old = request.fields!.find((f) => f.name === "amount")!;
        const amount = values.amount;
        setLog((l) => [...l, `revise ${amount}`]);
        setRequest({
          ...request,
          revision: request.revision + 1,
          title: `Refund ${money(amount).replace(" USD", "")} to Jordan Reyes`,
          actionLabel: `Refund $${Number(amount)}`,
          fields: request.fields!.map((f) =>
            f.name === "amount" ? { ...f, value: money(amount), before: old.value, editable: { ...f.editable!, draft: amount } } : f,
          ),
          previous: { revision: request.revision, summary: request.title, status: "replaced" },
        });
      }}
    />
      {/* What the host received, for the tests. */}
      <p hidden data-testid="host-log">{log.join("|")}</p>
    </>
  );
}

function Motion() {
  const [n, setN] = useState(0);
  return (
    <div>
      <button
        type="button"
        onClick={() => setN((x) => x + 1)}
        className="mb-3 rounded-lg border border-border px-3 py-1.5 text-sm"
      >
        Remount
      </button>
      <ApprovalStep key={n} request={variant(rev2, "REQ-MOTION", "Refund $90.00 to Rui Costa")} decision="pending" onApprove={noop} onReject={noop} />
    </div>
  );
}

export function ApprovalFixture() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold">ApprovalStep fixture</h1>
      <p className="mt-1 text-sm text-muted-foreground">Dev-only states for the Playwright suite.</p>

      <section aria-labelledby="h-interactive" className="mt-8">
        <h2 id="h-interactive" className="mb-3 text-lg font-semibold">Keyboard flow</h2>
        <button type="button" data-testid="start" className="mb-3 rounded-lg border border-border px-3 py-1.5 text-sm">
          Start here
        </button>
        <div data-testid="interactive" className="light rounded-2xl bg-background p-3 text-foreground">
          <Interactive />
        </div>
      </section>

      {STATES.map((s) => (
        <section key={s.id} aria-labelledby={`h-${s.id}`} data-state={s.id} className="mt-10">
          <h2 id={`h-${s.id}`} className="mb-3 text-lg font-semibold">{s.name}</h2>
          <div className="grid gap-4">
            {(["light", "dark"] as const).map((theme) => (
              <Block key={theme} theme={theme} id={s.id}>
                <ApprovalStep
                  request={s.request}
                  decision={s.decision}
                  execution={s.execution}
                  statusNote={s.statusNote}
                  onApprove={noop}
                  onReject={noop}
                  {...s.extra}
                />
              </Block>
            ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="h-motion" className="mt-10" data-testid="motion">
        <h2 id="h-motion" className="mb-3 text-lg font-semibold">Entry motion</h2>
        <div className="light rounded-2xl bg-background p-3 text-foreground">
          <Motion />
        </div>
      </section>
    </main>
  );
}
