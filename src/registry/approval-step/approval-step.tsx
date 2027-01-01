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
  /** The value is already masked by the host (for example "Visa •••• 4417"). Shown with a "masked" note. Display only, not access control. */
  sensitive?: boolean;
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
  /** Approval is not allowed (policy, limits). The action button is hidden, the reason is shown, and `alternatives` offer what can run. */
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
  previous?: {
    revision: number;
    summary: string;
    /** invalidated: it was approved, but something material changed before it ran, so the approval wasn't used. */
    status: "replaced" | "expired" | "invalidated";
    reason?: string;
    recheckedAt?: string;
  };
  /** A consequence the agent couldn't confirm, or sources that disagree. Asking the agent becomes the main action. */
  uncertain?: {
    title?: string;
    text: ReactNode;
    sources?: string[];
    checkedAt?: string;
    /** Text of the tick that unlocks approving anyway. false: no approving until it's clarified. */
    acknowledge?: string | false;
  };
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
  | "superseded"
  /** The reviewer asked the agent to check something. Nothing can be approved until a new revision arrives. */
  | "clarifying";

export type ApprovalExecution = {
  /** cancelled: stopped before it ran, so nothing happened. */
  status: "queued" | "running" | "done" | "partial" | "failed" | "unknown" | "cancelled";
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

/** How a button looks. Its place never changes: the main action is always last. */
export type ApprovalButtonVariant = "primary" | "danger" | "danger-outline" | "outline";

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
  /** Ask the agent to check an unknown consequence. Shown when `request.uncertain` is set. */
  onClarify?: (question: string) => void;
  clarifyLabel?: string;
  /** Show the reviewer's name on the decision. false shows "a reviewer" (for exports or other viewers). Default true. */
  showReviewer?: boolean;
  /** How long the host keeps this record, from its own policy. Shown on the receipt only when passed. */
  retention?: { label: string; until?: string };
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
  /** Open with the editor showing, for docs and stories. Focus is not moved into it on mount. */
  defaultEditing?: boolean;
  /** Draft values the editor opens with when `defaultEditing` is set, such as { amount: "200.00" }. */
  defaultDrafts?: Record<string, string>;
  /** Change how the action and Reject look. By default a risky action is solid red, any other is the brand colour, and Reject has a red outline. */
  buttons?: { approve?: ApprovalButtonVariant; reject?: ApprovalButtonVariant };
  className?: string;
};

const RISK: Record<Risk, { label: string; style: string }> = {
  low: { label: "Low risk", style: "text-success bg-success/10" },
  medium: { label: "Needs review", style: "text-warning bg-warning/10" },
  high: { label: "Hard to undo", style: "text-danger bg-danger/10" },
};

/** Clicks this soon after a card (or revision) appears are ignored, so a stray Enter or tap never approves. */
const ARM_MS = 600;

/**
 * Cards in the first render (server HTML and its hydration) show at once; only cards that appear later, such as
 * one streamed into a chat, fade in. Server and client then render the same markup, with or without reduced motion,
 * and a page never sits invisible waiting for JavaScript.
 */
let pageHydrated = false;

const btn = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const primary = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground");
const secondary = cn(btn, "border border-border bg-background text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50");
/** Solid red, for a risky main action. text-background is light on the light theme's red and dark on the dark theme's. */
const danger = cn(btn, "bg-danger text-background hover:bg-danger/90");
/** Reject: an outlined button in the danger colour. Its own string, because cn() does not merge away secondary's text colour. */
const negative = cn(btn, "border border-danger/60 bg-background text-danger hover:bg-danger/5");
const VARIANT: Record<ApprovalButtonVariant, string> = { primary, danger, "danger-outline": negative, outline: secondary };
const link = "inline-flex min-h-7 items-center rounded px-1 text-sm text-primary-text underline decoration-1 underline-offset-4 hover:decoration-2 pointer-coarse:min-h-11";

function Chip({ tone, children }: { tone: "warn" | "ok" | "bad" | "mut" | "info"; children: ReactNode }) {
  const style = {
    warn: "bg-warning/10 text-warning",
    ok: "bg-success/10 text-success",
    bad: "bg-danger/10 text-danger",
    mut: "bg-muted text-foreground/80",
    info: "bg-info/10 text-info",
  }[tone];
  return <span className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-medium", style)}>{children}</span>;
}

/** `off` is aria-disabled, not disabled: an action waiting on a tick stays reachable, so keyboard users hear why. */
function ActionButton({ onClick, off, describedBy, className, children }: { onClick: () => void; off?: boolean; describedBy?: string; className: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-disabled={off || undefined}
      aria-describedby={describedBy}
      className={cn(className, "aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-muted aria-disabled:text-muted-foreground")}
    >
      {children}
    </button>
  );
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
    decidedBy: decidedByRaw,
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
    onClarify,
    clarifyLabel = "Ask the agent to check",
    showReviewer = true,
    retention,
    autoFocus = false,
    defaultEditing = false,
    defaultDrafts,
    buttons,
    className,
  } = props;

  const decidedBy =
    decidedByRaw && decidedByRaw.kind !== "policy" && !showReviewer ? { ...decidedByRaw, name: "a reviewer" } : decidedByRaw;

  const uid = useId();
  const titleId = `${uid}-title`;
  const reduce = useReducedMotion();
  const [enter] = useState(() => pageHydrated);
  useEffect(() => {
    pageHydrated = true;
  }, []);
  const key = `${r.id}#${r.revision}`;

  const [ack, setAck] = useState(false);
  const [selected, setSelected] = useState<string[]>(() => (r.items ?? []).filter((i) => i.selected !== false).map((i) => i.id));
  const [scope, setScope] = useState(r.scopes?.[0]?.id);
  const [editing, setEditing] = useState(defaultEditing);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => (defaultEditing && defaultDrafts) || {});
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [armed, setArmed] = useState(false);
  const [ackUnknown, setAckUnknown] = useState(false);
  const [asking, setAsking] = useState(false);
  const [question, setQuestion] = useState("");
  const [announce, setAnnounce] = useState("");
  const sent = useRef<string | null>(null);
  const safeRef = useRef<HTMLButtonElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  /** Set by Edit, so the editor takes focus when it opens. */
  const focusEditor = useRef(false);
  /** True while focus is inside this card. Only then may a state change move focus. */
  const focusInside = useRef(false);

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
    setAckUnknown(false);
    setAsking(false);
    setQuestion("");
  }

  useEffect(() => {
    sent.current = null;
    const t = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, [key]);

  // When the host puts the same revision back to pending (a failed send, a withdrawn route), allow one new submit.
  const lastDecision = useRef(decision);
  useEffect(() => {
    const was = lastDecision.current;
    lastDecision.current = decision;
    if (was !== decision && (decision === "pending" || decision === "deferred")) sent.current = null;
  }, [decision]);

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
  const unknownOk = !r.uncertain || (r.uncertain.acknowledge !== false && ackUnknown);
  const canApprove = !r.blocked && (!needsAck || ack) && count > 0 && !notAuthorized && unknownOk;

  const approve = () => {
    // One submission per revision: a double click or a retry of an old card never sends twice.
    if (!armed || !canApprove || sent.current === key) return;
    sent.current = key;
    onApprove({ requestId: r.id, revision: r.revision, selected: r.items ? selected : undefined, scope });
  };

  const startEdit = (draft?: Record<string, string>) => {
    setDrafts(draft ?? {});
    focusEditor.current = true;
    setEditing(true);
  };

  // The one main action, which always sits last: asking the agent, the safer option, the way around a block, or the action.
  const mainChoice = r.safer ?? (r.blocked ? r.alternatives?.[0] : undefined);
  const main = r.uncertain && onClarify ? "clarify" : mainChoice ? "choice" : r.blocked ? "none" : "approve";
  const otherChoices = [...(r.safer ? [r.safer] : []), ...(r.alternatives ?? [])].filter((a) => main !== "choice" || a !== mainChoice);

  const pick = (a: ApprovalAlternative) => (a.draft ? startEdit(a.draft) : a.onSelect?.());
  const reasonId = `${uid}-blocked`;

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
    if (decision === "clarifying") return <Chip tone="info"><LoaderCircle size={12} className="animate-spin motion-reduce:animate-none" aria-hidden /> Checking with the agent</Chip>;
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
      cancelled: <Chip tone="mut"><X size={12} aria-hidden /> Cancelled</Chip>,
    };
    return map[execution.status];
  };

  const ended = decision === "rejected" || decision === "expired" || decision === "withdrawn" || decision === "superseded";
  const showDetails = !ended || decision === "rejected";

  // One polite message per change, from a single live region that is always mounted.
  const said = (t?: string) => (t ? t.replace(/\.?$/, ".") : "");
  const message = (() => {
    if (editing) return "";
    if (decision === "approved") {
      const st = execution?.status;
      if (decidedBy?.kind === "policy" && st === "done") return `Done, allowed by policy. ${said(execution?.message)}`;
      if (!st || st === "queued") return "Approved. Not run yet.";
      if (st === "running") return "Running.";
      if (st === "done") return `Done. ${said(execution?.message)}`;
      if (st === "partial") return `Partly done. ${said(execution?.message)}`;
      if (st === "failed") return `Failed. ${said(execution?.message)}`;
      if (st === "cancelled") return "Cancelled. Nothing happened.";
      return "Outcome unknown. Check before retrying.";
    }
    switch (decision) {
      case "pending":
        if (r.previous?.status === "invalidated") return `Your approval wasn't used. ${said(r.previous.reason)} Review revision ${r.revision}.`;
        return r.revision > 1 ? `Revision ${r.revision} ready: ${r.title}.` : `Approval needed: ${r.title}.`;
      case "deferred": return "Deferred. Still pending.";
      case "routed": return "Sent to another reviewer.";
      case "submitting": return "Sending your decision. Nothing has run yet.";
      case "failed": return "Your decision didn't reach the agent. Nothing has run.";
      case "clarifying": return "Question sent. Nothing runs while the agent checks.";
      case "rejected": return "Rejected. Nothing was done.";
      case "expired": return "Expired. Nothing was done.";
      case "withdrawn": return "Withdrawn. Nothing was done.";
      case "superseded": return "This revision was replaced and can no longer be approved.";
    }
  })();
  useEffect(() => {
    const t = setTimeout(() => setAnnounce(message), 60);
    return () => clearTimeout(t);
  }, [message]);

  // Edit puts focus in the first field; Discard or Escape returns it to Edit (not after a new revision arrives).
  const editKey = useRef<string | null>(null);
  useEffect(() => {
    if (editing) {
      editKey.current = key;
      // Only an Edit the reviewer chose moves focus; an editor that opens with the card (defaultEditing) leaves it alone.
      if (focusEditor.current) {
        focusEditor.current = false;
        cardRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
      }
    } else if (editKey.current === key && focusInside.current) {
      editRef.current?.focus();
    }
    if (!editing) editKey.current = null;
  }, [editing, key]);

  // Focus only moves if it was already in this card: async updates never pull it from elsewhere on the page.
  // A new revision always lands on its heading, so the reviewer starts reading the changed request from the top.
  const focusedKey = useRef(key);
  useEffect(() => {
    if (focusedKey.current === key) return;
    focusedKey.current = key;
    if (focusInside.current) headingRef.current?.focus();
  }, [key]);
  // A new decision or outcome moves focus to the heading only if the control that had it is gone.
  useEffect(() => {
    if (!focusInside.current) return;
    const card = cardRef.current;
    const active = document.activeElement;
    if (card && (!active || active === document.body || !card.contains(active))) headingRef.current?.focus();
  }, [decision, execution?.status]);

  useEffect(() => {
    if (asking) document.getElementById(`${uid}-q`)?.focus();
  }, [asking, uid]);

  const sendQuestion = () => {
    if (!onClarify) return;
    const q = question.trim() || (typeof r.uncertain?.title === "string" ? r.uncertain.title : "Please confirm the impact before I decide.");
    onClarify(q);
    setAsking(false);
  };
  const approveBlockedReason = r.blocked
    ? r.blocked
    : r.uncertain && !unknownOk
      ? r.uncertain.acknowledge === false
        ? "the agent hasn't confirmed the impact yet."
        : "tick the box above to accept the unconfirmed impact."
      : undefined;

  return (
    <motion.section
      initial={!enter || reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", bounce: 0, duration: 0.3 }}
      ref={cardRef}
      onFocus={() => (focusInside.current = true)}
      onKeyDown={(e) => {
        // Escape backs out of editing or the question box, wherever focus is in the card.
        if (e.key !== "Escape") return;
        if (editing) setEditing(false);
        else if (asking) setAsking(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focusInside.current = false;
      }}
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
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announce}
      </p>
      <h3 id={titleId} ref={headingRef} tabIndex={-1} className="mt-2 text-[15px] font-semibold leading-snug focus:outline-none">
        {r.title}
      </h3>
      {r.reason && showDetails && !editing && <p className="mt-0.5 text-[13px] text-muted-foreground">{r.reason}</p>}

      {/* The last approval was not used: something material changed before it ran. */}
      {r.previous?.status === "invalidated" && !ended && decision !== "approved" && !editing && (
        <Evidence
          e={{
            tone: "block",
            title: `Your approval of Rev ${r.previous.revision} wasn't used`,
            text: r.previous.reason ?? "Something changed before it ran, so nothing was done.",
            checkedAt: r.previous.recheckedAt,
          }}
        />
      )}

      {/* Ended states: say what did not happen */}
      {ended && (
        <p className="mt-1">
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

      {/* A consequence nobody could confirm: say so, show the sources, and make asking the default. */}
      {showDetails && !ended && !editing && r.uncertain && decision !== "approved" && (
        <Section title="Impact not confirmed">
          <div className="rounded-lg border border-warning/40 bg-warning/5 px-3 py-2">
            <p className="flex items-center gap-1.5 font-semibold text-warning">
              <TriangleAlert size={14} aria-hidden /> {r.uncertain.title ?? "The agent couldn't confirm every effect"}
            </p>
            <div className="mt-0.5">{r.uncertain.text}</div>
            {(r.uncertain.sources?.length || r.uncertain.checkedAt) && (
              <p className="mt-1 text-xs text-muted-foreground">
                {r.uncertain.sources?.join(" · ")}
                {r.uncertain.checkedAt && `${r.uncertain.sources?.length ? " · " : ""}Checked ${r.uncertain.checkedAt}`}
              </p>
            )}
          </div>
        </Section>
      )}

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

      {decision === "clarifying" && (
        <div className="mt-3">
          {statusNote && (
            <div className="rounded-lg bg-muted/60 px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Your question</p>
              <p>{statusNote}</p>
            </div>
          )}
          <p className="mt-2 text-[13px]">Nothing runs while the agent checks. You&apos;ll get a new revision with the answer.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {onWithdraw && (
              <button type="button" onClick={onWithdraw} className={secondary}>
                Withdraw question
              </button>
            )}
            <span className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <button type="button" onClick={() => onReject()} className={VARIANT[buttons?.reject ?? "danger-outline"]}>
                Reject
              </button>
              <button type="button" aria-disabled="true" aria-describedby={`${uid}-wait`} className={cn(secondary, "cursor-not-allowed")}>
                {label}
              </button>
            </span>
          </div>
          <p id={`${uid}-wait`} className="mt-2 text-xs text-muted-foreground">
            {label} is unavailable until the agent answers.
          </p>
        </div>
      )}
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
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <button type="button" onClick={() => setEditing(false)} className={secondary}>
              Discard changes
            </button>
            <button type="button" onClick={submitRevision} disabled={editBlocked || !changed} className={primary}>
              Review revised request
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Your changes make a new revision. You review it before anything happens.</p>
        </div>
      ) : open ? (
        <div className="mt-4 space-y-3">
          {needsAck && !r.blocked && (
            <label className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/5 px-3 py-2">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-1 size-4 accent-[var(--danger)]" />
              <span>{r.confirm}</span>
            </label>
          )}
          {r.uncertain && r.uncertain.acknowledge !== false && !r.blocked && (
            <label className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/5 px-3 py-2">
              <input type="checkbox" checked={ackUnknown} onChange={(e) => setAckUnknown(e.target.checked)} className="mt-1 size-4 accent-[var(--warning)]" />
              <span>{r.uncertain.acknowledge ?? "I accept that this effect isn't confirmed"}</span>
            </label>
          )}
          {asking && onClarify && (
            <div className="rounded-lg border border-border p-3">
              <label htmlFor={`${uid}-q`} className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Your question for the agent
              </label>
              <textarea id={`${uid}-q`} rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-base sm:text-sm" />
              <div className="mt-2 flex flex-wrap gap-2 sm:justify-end">
                <button type="button" onClick={() => setAsking(false)} className={secondary}>
                  Cancel
                </button>
                <button type="button" onClick={sendQuestion} className={primary}>
                  Send question
                </button>
              </div>
            </div>
          )}
          {/* Other paths on the left. On the right: Reject, then the main action, which is always last. */}
          <div className="flex flex-wrap items-center gap-2">
            {onRevise && editable.length > 0 && (
              <button ref={editRef} type="button" onClick={() => startEdit()} className={secondary}>
                <Pencil size={14} aria-hidden /> Edit
              </button>
            )}
            {onRoute && (
              <button type="button" onClick={onRoute} className={secondary}>
                {routeLabel}
              </button>
            )}
            {otherChoices.map((a) => (
              <ActionButton key={a.label} onClick={() => pick(a)} describedBy={r.blocked ? reasonId : undefined} className={secondary}>
                {a.label}
              </ActionButton>
            ))}
            {!r.blocked && main !== "approve" && (
              <ActionButton onClick={approve} off={!canApprove} describedBy={approveBlockedReason ? reasonId : undefined} className={VARIANT[buttons?.approve ?? "outline"]}>
                {label}
              </ActionButton>
            )}
            {onDefer && decision === "pending" && (
              <button type="button" onClick={onDefer} className={link}>
                {deferLabel}
              </button>
            )}
            <span className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <button ref={safeRef} type="button" onClick={() => onReject()} className={VARIANT[buttons?.reject ?? "danger-outline"]}>
                {r.items ? "Don't do any" : "Reject"}
              </button>
              {main === "choice" && mainChoice && (
                <ActionButton onClick={() => pick(mainChoice)} describedBy={r.blocked ? reasonId : undefined} className={primary}>
                  {mainChoice.label}
                </ActionButton>
              )}
              {main === "clarify" && !asking && (
                <button type="button" onClick={() => setAsking(true)} className={primary}>
                  {clarifyLabel}
                </button>
              )}
              {/* A blocked action isn't shown at all: only what can run is offered, and the reason line says why. */}
              {main === "approve" && (
                <ActionButton
                  onClick={approve}
                  off={!canApprove}
                  describedBy={approveBlockedReason ? reasonId : undefined}
                  className={VARIANT[buttons?.approve ?? (needsAck || r.risk === "high" ? "danger" : "primary")]}
                >
                  {label}
                </ActionButton>
              )}
            </span>
          </div>
          {approveBlockedReason && (
            <p id={`${uid}-blocked`} className="text-xs text-muted-foreground">
              {r.blocked ? <>{label} can&apos;t be approved here: {r.blocked}</> : <>{label} is unavailable: {approveBlockedReason}</>}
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
        <p className="mt-4 text-muted-foreground">
          Sending your decision. Nothing has run yet.
        </p>
      )}

      {decision === "failed" && (
        <div className="mt-4">
          <p>Your decision didn&apos;t reach the agent. Nothing has run.</p>
          <div className="mt-2 flex flex-wrap gap-2 sm:justify-end">
            {onCheck && (
              <button type="button" onClick={onCheck} className={secondary}>
                Check status
              </button>
            )}
            {onRetry && (
              <button type="button" onClick={onRetry} className={primary}>
                Try again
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

      {decision === "approved" && (
        <Outcome execution={execution} decidedBy={decidedBy} request={r} retention={retention} onCancel={onCancel} onRetry={onRetry} onCheck={onCheck} />
      )}

      {r.previous && (
        <p className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <Chip tone="mut">Rev {r.previous.revision}</Chip>
          {r.previous.summary} ·{" "}
          {r.previous.status === "replaced"
            ? `replaced by Rev ${r.revision}, can no longer be approved`
            : r.previous.status === "invalidated"
              ? "approved, but invalidated before it ran"
              : "expired, no longer valid"}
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
            {f.sensitive && <span className="ml-1.5 text-xs font-normal text-muted-foreground">(masked)</span>}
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
  retention,
  onCancel,
  onRetry,
  onCheck,
}: {
  execution?: ApprovalExecution;
  decidedBy?: Props["decidedBy"];
  request: ApprovalRequest;
  retention?: Props["retention"];
  onCancel?: () => void;
  onRetry?: () => void;
  onCheck?: () => void;
}) {
  const s = execution?.status;
  const final = s === "done" || s === "partial" || s === "failed" || s === "unknown" || s === "cancelled";

  if (!final) {
    return (
      <div className="mt-3 space-y-2">
        <div className="rounded-lg border border-border px-3 py-2">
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
        <div className="min-w-0 rounded-lg border border-border px-3 py-2 [overflow-wrap:anywhere]">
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
      {retention && (
        <p className="mt-1 text-xs text-muted-foreground">
          {retention.label}
          {retention.until && ` · until ${retention.until}`}
        </p>
      )}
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
