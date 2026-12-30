"use client";

import { Ban, Check, CircleCheck, Clock, LoaderCircle, Pencil, ShieldCheck, TriangleAlert, UserRound, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Risk = "low" | "medium" | "high";

/** One fact about the action. `before` shows what it replaces; `editable` lets the reviewer change it. */
export type ApprovalField = {
  name: string;
  label: string;
  value: ReactNode;
  before?: ReactNode;
  /** A short warning next to the value, such as "New external address". */
  flag?: string;
  /** Allow the reviewer to change it. `draft` is the editable text; it defaults to `value` when that is a string. */
  editable?: { draft?: string; multiline?: boolean; inputMode?: "text" | "decimal" | "email"; check?: (draft: string) => FieldCheck | undefined };
};
export type FieldCheck = { tone: "ok" | "block"; text: string };

/** Something the reviewer can check: a policy, a record, a source. */
export type ApprovalEvidence = {
  tone: "ok" | "warn" | "block" | "info";
  title: string;
  text: ReactNode;
  source?: string;
  checkedAt?: string;
  /** Opens the source without leaving the card, for example in a side panel. */
  onOpen?: () => void;
  openLabel?: string;
};

/** A safer or narrower version of the request. `draft` opens the editor prefilled; `onSelect` runs instead. */
export type ApprovalAlternative = { label: string; draft?: Record<string, string>; onSelect?: () => void };

export type BatchItem = { id: string; label: ReactNode; detail?: ReactNode; flag?: string; selected?: boolean };
export type PermissionScope = { id: string; label: string; detail?: string };
export type Reviewer = { name: string; role?: string; status: "waiting" | "approved" | "rejected" | "not-opened" };

export type ApprovalRequest = {
  id: string;
  /** Starts at 1. Every material change makes a new revision, and a decision is only valid for one. */
  revision: number;
  /** The specific action: "Refund $300.00 to Dana Ortiz", never "Approve tool call". */
  title: string;
  /** The approve button's words: "Refund $300". A function gets the batch count and the chosen scope. */
  actionLabel: string | ((ctx: { selected: number; scope?: string }) => string);
  /** Who asks: the agent or workflow. */
  requester?: string;
  /** One or two sentences linking the request to the person's goal. */
  reason?: string;
  fields?: ApprovalField[];
  /** What stays the same, so the reviewer knows the limits of the change. */
  unchanged?: string;
  /** Full text the action sends, such as an email body. Never collapsed. */
  body?: { label: string; text: string };
  attachments?: { name: string; size?: string; onPreview?: () => void }[];
  evidence?: ApprovalEvidence[];
  /** Effects on people, money, records, privacy and whether it can be undone. */
  impact?: string[];
  risk: Risk;
  /** Why the person is asked now, who is waiting, and what an honest holding update said. */
  waiting?: string;
  /** What happens with no answer, such as "Expires at 18:00; nothing is refunded." */
  ifNoResponse?: string;
  /** Approval is not allowed (policy, limits). The reason is shown and Approve stays visible but disabled. */
  blocked?: string;
  /** Text of a deliberate acknowledgement for consequential actions. Approve unlocks once it is ticked. */
  confirm?: string;
  /** A reversible option offered before the irreversible one, such as "Move to trash instead". */
  safer?: ApprovalAlternative;
  alternatives?: ApprovalAlternative[];
  /** Batch: several items the reviewer can include or leave out. */
  items?: BatchItem[];
  /** Summary of the batch's total impact. Gets the selected count. */
  total?: (selected: number) => string;
  /** Permission request: the first scope is the default, and should be one-time. */
  scopes?: PermissionScope[];
  /** The revision this one replaced, shown closed at the bottom. */
  previous?: { revision: number; summary: string; status: "replaced" | "expired" };
};

export type ApprovalDecision =
  | "pending"
  | "deferred"
  | "routed"
  | "submitting"
  | "failed"
  | "approved"
  | "rejected"
  | "expired"
  | "withdrawn"
  | "superseded";

export type ApprovalExecution = {
  status: "queued" | "running" | "done" | "partial" | "failed" | "unknown";
  /** One line on what actually happened. */
  message?: string;
  /** Extra facts for the receipt: references, times, notifications. */
  facts?: string[];
  /** Per-item outcome for a batch. */
  items?: { label: ReactNode; status: "done" | "failed" | "skipped"; note?: string }[];
  progress?: { label: string; step: number; of: number };
  /** Cancel is only offered while this is true. */
  cancellable?: boolean;
  /** Plain words on undo: "Can't be undone" or "Reopenable for 30 days". */
  undo?: string;
};

export type ApprovalSubmit = { requestId: string; revision: number; selected?: string[]; scope?: string };
export type ApprovalRevision = { requestId: string; revision: number; values: Record<string, string>; note: string };

type Props = {
  request: ApprovalRequest;
  decision: ApprovalDecision;
  execution?: ApprovalExecution;
  /** Who decided and when. `policy` marks an automatic action no person approved. */
  decidedBy?: { name: string; at: string; kind?: "human" | "policy"; note?: string };
  /** The reviewer may not decide. Decision buttons are hidden and the reason is shown. */
  notAuthorized?: { reason: string; routeLabel?: string; onRoute?: () => void };
  /** Shown while deferred or routed: reminder time, who else can answer. */
  statusNote?: string;
  reviewers?: Reviewer[];
  onApprove: (submit: ApprovalSubmit) => void;
  /** Feedback is optional; it is passed only if the person writes one. */
  onReject: (feedback?: string) => void;
  /** Called with the edited values. The host returns a new revision for review; nothing runs. */
  onRevise?: (revision: ApprovalRevision) => void;
  onDefer?: () => void;
  deferLabel?: string;
  onRoute?: () => void;
  routeLabel?: string;
  onWithdraw?: () => void;
  /** Cancel a queued execution. Only shown while `execution.cancellable`. */
  onCancel?: () => void;
  /** Retry a failed submission (same decision id) or failed items. */
  onRetry?: () => void;
  /** Check an unknown outcome before any retry. */
  onCheck?: () => void;
  /** Fresh request after expiry. */
  onRefresh?: () => void;
  refreshLabel?: string;
  /** Send optional rejection feedback to the agent. */
  onFeedback?: (text: string) => void;
  /** Focus the safe choice when the card appears. Off by default: streamed cards never steal focus. */
  autoFocus?: boolean;
  className?: string;
};

const RISK: Record<Risk, { label: string; style: string }> = {
  low: { label: "Low risk", style: "text-success bg-success/10" },
  medium: { label: "Needs review", style: "text-warning bg-warning/10" },
  high: { label: "Hard to undo", style: "text-danger bg-danger/10" },
};

/** Clicks this soon after a card (or revision) appears are ignored, so a stray Enter or tap never approves. */
const ARM_MS = 600;

const btn = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const primary = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground");
const secondary = cn(btn, "border border-border bg-background text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50");
const link = "inline-flex min-h-7 items-center rounded px-1 text-sm text-primary underline-offset-4 hover:underline pointer-coarse:min-h-11";

function Chip({ tone, children }: { tone: "warn" | "ok" | "bad" | "mut" | "info"; children: ReactNode }) {
  const style = {
    warn: "bg-warning/10 text-warning",
    ok: "bg-success/10 text-success",
    bad: "bg-danger/10 text-danger",
    mut: "bg-muted text-foreground/80",
    info: "bg-primary/10 text-primary",
  }[tone];
  return <span className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-medium", style)}>{children}</span>;
}

function Section({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-3", className)}>
      {title && <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>}
      {children}
    </div>
  );
}

/**
 * Human-in-the-loop decision card. It shows the exact action, why it is asked, the evidence and the
 * impact; lets the reviewer approve, reject, narrow or correct it; and keeps the decision apart from
 * what actually ran. A decision is bound to one request id and revision, so an edited or changed
 * request always comes back for review instead of being approved by the old click.
 */
export function ApprovalStep(props: Props) {
  const {
    request: r,
    decision,
    execution,
    decidedBy,
    notAuthorized,
    statusNote,
    reviewers,
    onApprove,
    onReject,
    onRevise,
    onDefer,
    deferLabel = "Decide later",
    onRoute,
    routeLabel = "Send to a reviewer",
    onWithdraw,
    onCancel,
    onRetry,
    onCheck,
    onRefresh,
    refreshLabel = "Ask again",
    onFeedback,
    autoFocus = false,
    className,
  } = props;

  const uid = useId();
  const titleId = `${uid}-title`;
  const reduce = useReducedMotion();
  const key = `${r.id}#${r.revision}`;

  const [ack, setAck] = useState(false);
  const [selected, setSelected] = useState<string[]>(() => (r.items ?? []).filter((i) => i.selected !== false).map((i) => i.id));
  const [scope, setScope] = useState(r.scopes?.[0]?.id);
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [armed, setArmed] = useState(false);
  const sent = useRef<string | null>(null);
  const safeRef = useRef<HTMLButtonElement>(null);

  // A new request or revision resets everything the reviewer did on the old one.
  const [seen, setSeen] = useState(key);
  if (seen !== key) {
    setSeen(key);
    setAck(false);
    setEditing(false);
    setDrafts({});
    setNote("");
    setSelected((r.items ?? []).filter((i) => i.selected !== false).map((i) => i.id));
    setScope(r.scopes?.[0]?.id);
    setArmed(false);
  }

  useEffect(() => {
    sent.current = null;
    const t = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, [key]);

  useEffect(() => {
    if (autoFocus && (decision === "pending" || decision === "deferred")) safeRef.current?.focus();
  }, [autoFocus, decision, key]);

  const open = decision === "pending" || decision === "deferred";
  const editable = (r.fields ?? []).filter((f) => f.editable);
  const draftOf = (f: ApprovalField) => drafts[f.name] ?? f.editable?.draft ?? (typeof f.value === "string" ? f.value : "");
  const checks = editable.map((f) => f.editable?.check?.(draftOf(f)));
  const editBlocked = checks.some((c) => c?.tone === "block");
  const changed = editable.some((f) => draftOf(f) !== (f.editable?.draft ?? (typeof f.value === "string" ? f.value : ""))) || note.trim() !== "";

  const count = r.items ? selected.length : 1;
  const label = typeof r.actionLabel === "function" ? r.actionLabel({ selected: count, scope }) : r.actionLabel;
  const needsAck = !!r.confirm;
  const canApprove = !r.blocked && (!needsAck || ack) && count > 0 && !notAuthorized;

  const approve = () => {
    // One submission per revision: a double click or a retry of an old card never sends twice.
    if (!armed || !canApprove || sent.current === key) return;
    sent.current = key;
    onApprove({ requestId: r.id, revision: r.revision, selected: r.items ? selected : undefined, scope });
  };

  const startEdit = (draft?: Record<string, string>) => {
    setDrafts(draft ?? {});
    setEditing(true);
  };

  const submitRevision = () => {
    if (!onRevise || editBlocked || !changed) return;
    const values = Object.fromEntries(editable.map((f) => [f.name, draftOf(f)]));
    onRevise({ requestId: r.id, revision: r.revision, values, note: note.trim() });
  };

  const header = () => {
    if (decision === "approved" || decision === "rejected" || decision === "expired" || decision === "withdrawn" || decision === "superseded")
      return null;
    if (notAuthorized) return <Chip tone="mut"><Ban size={12} aria-hidden /> You can&apos;t approve this</Chip>;
    if (editing) return <Chip tone="info"><Pencil size={12} aria-hidden /> Editing · nothing sent</Chip>;
    if (decision === "deferred") return <Chip tone="warn"><Clock size={12} aria-hidden /> Deferred · still pending</Chip>;
    if (decision === "routed") return <Chip tone="warn"><UserRound size={12} aria-hidden /> Waiting on another reviewer</Chip>;
    if (decision === "submitting") return <Chip tone="mut"><LoaderCircle size={12} className="animate-spin motion-reduce:animate-none" aria-hidden /> Sending your decision</Chip>;
    if (decision === "failed") return <Chip tone="bad"><TriangleAlert size={12} aria-hidden /> Decision not delivered</Chip>;
    return <Chip tone="warn"><Clock size={12} aria-hidden /> Approval required</Chip>;
  };

  const resolvedChip = () => {
    const who = decidedBy ? `${decidedBy.kind === "policy" ? "Allowed by policy" : `by ${decidedBy.name}`} · ${decidedBy.at}` : "";
    if (decision === "approved")
      return decidedBy?.kind === "policy" ? (
        <Chip tone="info"><ShieldCheck size={12} aria-hidden /> {who}</Chip>
      ) : (
        <Chip tone="ok"><Check size={12} aria-hidden /> Approved {who}</Chip>
      );
    if (decision === "rejected") return <Chip tone="mut"><X size={12} aria-hidden /> Rejected {who}</Chip>;
    if (decision === "expired") return <Chip tone="mut"><Clock size={12} aria-hidden /> Expired{decidedBy ? ` · ${decidedBy.at}` : ""}</Chip>;
    if (decision === "withdrawn") return <Chip tone="mut">Withdrawn{decidedBy ? ` · ${decidedBy.at}` : ""}</Chip>;
    if (decision === "superseded") return <Chip tone="mut">Replaced by a newer revision</Chip>;
    return null;
  };

  const execChip = () => {
    if (decision !== "approved" || !execution) return null;
    const map = {
      queued: <Chip tone="mut">Not run yet</Chip>,
      running: <Chip tone="info"><LoaderCircle size={12} className="animate-spin motion-reduce:animate-none" aria-hidden /> Running</Chip>,
      done: <Chip tone="ok"><CircleCheck size={12} aria-hidden /> Done</Chip>,
      partial: <Chip tone="warn"><TriangleAlert size={12} aria-hidden /> Partly done</Chip>,
      failed: <Chip tone="bad"><TriangleAlert size={12} aria-hidden /> Failed</Chip>,
      unknown: <Chip tone="bad"><TriangleAlert size={12} aria-hidden /> Outcome unknown</Chip>,
    };
    return map[execution.status];
  };

  const ended = decision === "rejected" || decision === "expired" || decision === "withdrawn" || decision === "superseded";
  const showDetails = !ended || decision === "rejected";

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", bounce: 0, duration: 0.3 }}
      aria-labelledby={titleId}
      aria-busy={decision === "submitting" || execution?.status === "running" || undefined}
      data-request={r.id}
      data-revision={r.revision}
      className={cn(
        "rounded-xl border bg-card p-4 text-sm leading-relaxed text-foreground",
        open || decision === "failed" || decision === "routed" ? "border-warning/50" : "border-border",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2">
        {header()}
        {resolvedChip()}
        {execChip()}
        <Chip tone={r.revision > 1 ? "info" : "mut"}>Rev {r.revision}</Chip>
        {open && !editing && <span className={cn("rounded-full px-2 py-0.5 text-xs", RISK[r.risk].style)}>{RISK[r.risk].label}</span>}
        {r.requester && <span className="ml-auto text-xs text-muted-foreground">{r.requester}</span>}
      </div>
      <h3 id={titleId} className="mt-2 text-[15px] font-semibold leading-snug">
        {r.title}
      </h3>
      {r.reason && showDetails && !editing && <p className="mt-0.5 text-[13px] text-muted-foreground">{r.reason}</p>}

      {/* Ended states: say what did not happen */}
      {ended && (
        <p role="status" className="mt-1">
          {decision === "rejected" && "Not done. The agent stopped this action and changed nothing."}
          {decision === "expired" && "No decision was made in time, so nothing was done."}
          {decision === "withdrawn" && (statusNote ?? "The agent withdrew this request. Nothing was done.")}
          {decision === "superseded" && "This revision can no longer be approved. Review the newer one."}
        </p>
      )}

      {/* Preview */}
      {showDetails && !ended && r.fields && r.fields.length > 0 && (
        <Section title={editing ? undefined : r.items ? undefined : "What will happen"}>
          {editing ? (
            <div className="space-y-3">
              {r.fields.map((f, i) =>
                f.editable ? (
                  <EditField key={f.name} id={`${uid}-${f.name}`} field={f} value={draftOf(f)} check={checks[editable.indexOf(f)]} onChange={(v) => setDrafts((d) => ({ ...d, [f.name]: v }))} />
                ) : (
                  <Fields key={f.name + i} fields={[f]} />
                ),
              )}
              {onRevise && (
                <div>
                  <label htmlFor={`${uid}-note`} className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Note to the agent (optional)
                  </label>
                  <textarea id={`${uid}-note`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-base sm:text-sm" />
                </div>
              )}
            </div>
          ) : (
            <Fields fields={r.fields} />
          )}
          {r.unchanged && !editing && <p className="mt-1.5 text-xs text-muted-foreground">{r.unchanged}</p>}
        </Section>
      )}

      {showDetails && !ended && !editing && r.body && (
        <Section title={r.body.label}>
          <div className="whitespace-pre-line rounded-lg border border-border bg-background p-3">{r.body.text}</div>
        </Section>
      )}

      {showDetails && !ended && !editing && r.attachments && r.attachments.length > 0 && (
        <Section>
          <ul className="flex flex-wrap gap-2" aria-label="Attachments">
            {r.attachments.map((a) => (
              <li key={a.name} className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1 text-xs">
                {a.name}
                {a.size && <span className="text-muted-foreground">· {a.size}</span>}
                {a.onPreview && (
                  <button type="button" onClick={a.onPreview} className={link} aria-label={`Preview ${a.name}`}>
                    Preview
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Batch */}
      {r.items && !ended && (
        <Section title={`Items · ${selected.length} of ${r.items.length} selected`}>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {r.items.map((it) => {
              const on = selected.includes(it.id);
              return (
                <li key={it.id} className="flex items-start gap-2.5 px-3 py-2">
                  <input
                    id={`${uid}-i-${it.id}`}
                    type="checkbox"
                    checked={on}
                    disabled={!open}
                    onChange={() => setSelected((s) => (on ? s.filter((x) => x !== it.id) : [...s, it.id]))}
                    className="mt-1 size-4 accent-primary"
                  />
                  <label htmlFor={`${uid}-i-${it.id}`} className="flex-1">
                    <span className={cn(!on && "text-muted-foreground")}>{it.label}</span>
                    {it.flag && <span className="ml-1.5"><Chip tone="bad">{it.flag}</Chip></span>}
                    {it.detail && <span className="block text-xs text-muted-foreground">{it.detail}</span>}
                    {!on && <span className="block text-xs text-muted-foreground">Left out</span>}
                  </label>
                </li>
              );
            })}
          </ul>
          {r.total && <p className="mt-1.5 text-xs text-muted-foreground">{r.total(selected.length)}</p>}
        </Section>
      )}

      {/* Permission scope */}
      {r.scopes && open && !editing && (
        <Section title="Allow for">
          <div role="radiogroup" aria-label="How long to allow" className="space-y-1.5">
            {r.scopes.map((s) => (
              <label key={s.id} className={cn("flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2", scope === s.id ? "border-primary" : "border-border")}>
                <input type="radio" name={`${uid}-scope`} checked={scope === s.id} onChange={() => setScope(s.id)} className="mt-1 accent-primary" />
                <span>
                  <span className="font-medium">{s.label}</span>
                  {s.detail && <span className="block text-xs text-muted-foreground">{s.detail}</span>}
                </span>
              </label>
            ))}
          </div>
        </Section>
      )}

      {/* Evidence */}
      {showDetails && !ended && !editing && r.evidence?.map((e) => <Evidence key={e.title} e={e} />)}

      {/* Impact */}
      {showDetails && !ended && !editing && r.impact && r.impact.length > 0 && (
        <Section title="Impact">
          <ul className="list-disc space-y-0.5 pl-5">
            {r.impact.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </Section>
      )}

      {/* Waiting and what happens without an answer */}
      {open && !editing && (r.waiting || r.ifNoResponse) && (
        <Section className="rounded-lg border border-border px-3 py-2">
          {r.waiting && <p>{r.waiting}</p>}
          {r.ifNoResponse && <p className="text-xs text-muted-foreground">{r.ifNoResponse}</p>}
        </Section>
      )}

      {(decision === "deferred" || decision === "routed") && statusNote && <p className="mt-3 text-[13px]">{statusNote}</p>}
      {reviewers && reviewers.length > 0 && (decision === "routed" || open) && (
        <Section title="Reviewers">
          <ul className="space-y-0.5 text-[13px]">
            {reviewers.map((p) => (
              <li key={p.name}>
                {p.name}
                {p.role && <span className="text-muted-foreground"> ({p.role})</span>} ·{" "}
                <span className="text-muted-foreground">{{ waiting: "deciding", approved: "approved", rejected: "rejected", "not-opened": "not opened yet" }[p.status]}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Controls */}
      {notAuthorized && open ? (
        <div className="mt-4">
          <p className="mb-2">{notAuthorized.reason}</p>
          {notAuthorized.onRoute && (
            <button type="button" onClick={notAuthorized.onRoute} className={primary}>
              {notAuthorized.routeLabel ?? "Ask someone who can"}
            </button>
          )}
        </div>
      ) : editing ? (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={submitRevision} disabled={editBlocked || !changed} className={primary}>
              Review revised request
            </button>
            <button type="button" onClick={() => setEditing(false)} className={secondary}>
              Discard changes
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Your changes make a new revision. You review it before anything happens.</p>
        </div>
      ) : open ? (
        <div className="mt-4 space-y-3">
          {r.safer && (
            <button type="button" onClick={() => (r.safer!.draft ? startEdit(r.safer!.draft) : r.safer!.onSelect?.())} className={primary}>
              {r.safer.label}
            </button>
          )}
          {needsAck && !r.blocked && (
            <label className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/5 px-3 py-2">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-1 size-4 accent-[var(--danger)]" />
              <span>{r.confirm}</span>
            </label>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={approve}
              disabled={!canApprove}
              aria-describedby={r.blocked ? `${uid}-blocked` : undefined}
              className={r.safer || needsAck ? cn(secondary, "enabled:border-danger/50 enabled:text-danger") : primary}
            >
              {label}
            </button>
            {r.alternatives?.map((a) => (
              <button key={a.label} type="button" onClick={() => (a.draft ? startEdit(a.draft) : a.onSelect?.())} className={r.blocked ? primary : secondary}>
                {a.label}
              </button>
            ))}
            {onRevise && editable.length > 0 && (
              <button type="button" onClick={() => startEdit()} className={secondary}>
                <Pencil size={14} aria-hidden /> Edit
              </button>
            )}
            {onRoute && (
              <button type="button" onClick={onRoute} className={secondary}>
                {routeLabel}
              </button>
            )}
            <button ref={safeRef} type="button" onClick={() => onReject()} className={secondary}>
              {r.items ? "Don't do any" : "Reject"}
            </button>
            {onDefer && decision === "pending" && (
              <button type="button" onClick={onDefer} className={link}>
                {deferLabel}
              </button>
            )}
          </div>
          {r.blocked && (
            <p id={`${uid}-blocked`} className="text-xs text-muted-foreground">
              {label} is unavailable: {r.blocked}
            </p>
          )}
        </div>
      ) : null}

      {decision === "routed" && onWithdraw && (
        <div className="mt-4">
          <button type="button" onClick={onWithdraw} className={secondary}>
            Withdraw request
          </button>
        </div>
      )}

      {decision === "submitting" && (
        <p role="status" className="mt-4 text-muted-foreground">
          Sending your decision. Nothing has run yet.
        </p>
      )}

      {decision === "failed" && (
        <div className="mt-4">
          <p role="status">Your decision didn&apos;t reach the agent. Nothing has run.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {onRetry && (
              <button type="button" onClick={onRetry} className={primary}>
                Try again
              </button>
            )}
            {onCheck && (
              <button type="button" onClick={onCheck} className={secondary}>
                Check status
              </button>
            )}
          </div>
        </div>
      )}

      {decision === "rejected" && onFeedback && (
        <div className="mt-3">
          {feedbackSent ? (
            <p className="text-xs text-muted-foreground">Sent to the agent.</p>
          ) : (
            <>
              <label htmlFor={`${uid}-fb`} className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Tell the agent why (optional)
              </label>
              <textarea id={`${uid}-fb`} rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-base sm:text-sm" />
              <button
                type="button"
                disabled={!feedback.trim()}
                onClick={() => {
                  onFeedback(feedback.trim());
                  setFeedbackSent(true);
                }}
                className={cn(secondary, "mt-2")}
              >
                Send to agent
              </button>
            </>
          )}
        </div>
      )}

      {decision === "expired" && onRefresh && (
        <button type="button" onClick={onRefresh} className={cn(secondary, "mt-3")}>
          {refreshLabel}
        </button>
      )}

      {decision === "approved" && <Outcome execution={execution} decidedBy={decidedBy} request={r} onCancel={onCancel} onRetry={onRetry} onCheck={onCheck} />}

      {r.previous && (
        <p className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <Chip tone="mut">Rev {r.previous.revision}</Chip>
          {r.previous.summary} · {r.previous.status === "replaced" ? `replaced by Rev ${r.revision}, can no longer be approved` : "expired, no longer valid"}
        </p>
      )}
    </motion.section>
  );
}

function Fields({ fields }: { fields: ApprovalField[] }) {
  return (
    <dl className="grid grid-cols-[minmax(5.5rem,auto)_1fr] gap-x-3 gap-y-1 rounded-lg bg-muted/60 px-3 py-2.5">
      {fields.map((f) => (
        <div key={f.name} className="contents">
          <dt className="text-muted-foreground">{f.label}</dt>
          <dd className="min-w-0 break-words font-medium">
            {f.before !== undefined && (
              <>
                <del className="font-normal text-muted-foreground">{f.before}</del>
                <span aria-hidden> → </span>
                <span className="sr-only"> changed to </span>
              </>
            )}
            {f.value}
            {f.flag && <span className="ml-1.5 align-middle"><Chip tone="bad">{f.flag}</Chip></span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function EditField({ id, field, value, check, onChange }: { id: string; field: ApprovalField; value: string; check?: FieldCheck; onChange: (v: string) => void }) {
  const cls = "w-full rounded-lg border border-border bg-background px-2.5 py-2 text-base sm:text-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20";
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {field.label}
      </label>
      {field.editable?.multiline ? (
        <textarea id={id} rows={4} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={check ? `${id}-c` : undefined} className={cls} />
      ) : (
        <input id={id} value={value} inputMode={field.editable?.inputMode} onChange={(e) => onChange(e.target.value)} aria-describedby={check ? `${id}-c` : undefined} aria-invalid={check?.tone === "block" || undefined} className={cls} />
      )}
      {check && (
        <p id={`${id}-c`} className={cn("mt-1 flex items-center gap-1 text-xs", check.tone === "ok" ? "text-success" : "text-danger")}>
          {check.tone === "ok" ? <Check size={12} aria-hidden /> : <TriangleAlert size={12} aria-hidden />}
          {check.text}
        </p>
      )}
    </div>
  );
}

function Evidence({ e }: { e: ApprovalEvidence }) {
  const tone = {
    ok: { box: "border-success/30 bg-success/5", text: "text-success", Icon: Check },
    warn: { box: "border-warning/40 bg-warning/5", text: "text-warning", Icon: TriangleAlert },
    block: { box: "border-danger/30 bg-danger/5", text: "text-danger", Icon: TriangleAlert },
    info: { box: "border-border", text: "text-foreground", Icon: ShieldCheck },
  }[e.tone];
  return (
    <Section title="Evidence">
      <div className={cn("rounded-lg border px-3 py-2", tone.box)}>
        <p className={cn("flex items-center gap-1.5 font-semibold", tone.text)}>
          <tone.Icon size={14} aria-hidden /> {e.title}
        </p>
        <div className="mt-0.5">{e.text}</div>
        {(e.source || e.checkedAt || e.onOpen) && (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            {e.source && <span>{e.source}</span>}
            {e.checkedAt && <span>Checked {e.checkedAt}</span>}
            {e.onOpen && (
              <button type="button" onClick={e.onOpen} className={link}>
                {e.openLabel ?? "Open source"}
              </button>
            )}
          </p>
        )}
      </div>
    </Section>
  );
}

function Outcome({
  execution,
  decidedBy,
  request: r,
  onCancel,
  onRetry,
  onCheck,
}: {
  execution?: ApprovalExecution;
  decidedBy?: Props["decidedBy"];
  request: ApprovalRequest;
  onCancel?: () => void;
  onRetry?: () => void;
  onCheck?: () => void;
}) {
  const s = execution?.status;
  const final = s === "done" || s === "partial" || s === "failed" || s === "unknown";

  if (!final) {
    return (
      <div className="mt-3 space-y-2">
        <div role="status" className="rounded-lg border border-border px-3 py-2">
          {s === "running" ? (
            <>
              <p className="flex items-center justify-between gap-2">
                <span>{execution?.progress?.label ?? execution?.message ?? "Running…"}</span>
                {execution?.progress && (
                  <span className="text-xs text-muted-foreground">
                    step {execution.progress.step} of {execution.progress.of}
                  </span>
                )}
              </p>
              {execution?.progress && (
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(execution.progress.step / execution.progress.of) * 100}%` }} />
                </div>
              )}
            </>
          ) : (
            <p>
              <b className="font-medium">Approved, not run yet.</b> {execution?.message ?? "The agent reports the result when it finishes."}
            </p>
          )}
        </div>
        {execution?.cancellable && onCancel ? (
          <button type="button" onClick={onCancel} className={secondary}>
            Cancel
          </button>
        ) : s === "running" ? (
          <p className="text-xs text-muted-foreground">It can no longer be cancelled.</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="min-w-0 rounded-lg border border-border px-3 py-2 [overflow-wrap:anywhere]">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{decidedBy?.kind === "policy" ? "Authorised by" : "Decision"}</p>
          {decidedBy?.kind === "policy" ? (
            <p>{decidedBy.name}. No person approved this.</p>
          ) : (
            <p>
              Approved: {r.title}
              {r.items && ` (${execution?.items?.filter((i) => i.status !== "skipped").length ?? ""} items)`}
            </p>
          )}
          <p className="mt-0.5 text-xs text-muted-foreground">
            Rev {r.revision}
            {decidedBy?.note && ` · ${decidedBy.note}`}
            {decidedBy && decidedBy.kind !== "policy" && ` · ${decidedBy.name}, ${decidedBy.at}`}
          </p>
        </div>
        <div className="min-w-0 rounded-lg border border-border px-3 py-2 [overflow-wrap:anywhere]" role="status">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">What happened</p>
          <p className={cn(s === "failed" || s === "unknown" ? "text-danger" : undefined)}>{execution?.message}</p>
          {execution?.facts && (
            <ul className="mt-0.5 text-xs text-muted-foreground">
              {execution.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {execution?.items && (
        <ul className="mt-2 space-y-0.5">
          {execution.items.map((i, n) => (
            <li key={n} className={cn("flex gap-1.5", i.status === "failed" && "text-danger", i.status === "skipped" && "text-muted-foreground")}>
              {i.status === "done" ? <Check size={14} className="mt-0.5 shrink-0" aria-hidden /> : i.status === "failed" ? <TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden /> : <span className="w-3.5" />}
              <span>
                {i.label} · {i.status === "done" ? "done" : i.status === "failed" ? "failed" : "left out"}
                {i.note && `: ${i.note}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {execution?.undo && <p className="mt-2 text-xs text-muted-foreground">{execution.undo}</p>}
      {(s === "unknown" && onCheck) || ((s === "failed" || s === "partial") && onRetry) ? (
        <div className="mt-2 flex gap-2">
          {s === "unknown" && onCheck && (
            <button type="button" onClick={onCheck} className={primary}>
              Check what happened
            </button>
          )}
          {(s === "failed" || s === "partial") && onRetry && (
            <button type="button" onClick={onRetry} className={secondary}>
              Retry what failed
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
