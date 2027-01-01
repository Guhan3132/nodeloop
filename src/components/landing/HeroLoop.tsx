"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { ArrowUp, MousePointer2, Pause, Play, RotateCcw } from "lucide-react";
import {
  ApprovalStep,
  type ApprovalDecision,
  type ApprovalExecution,
  type ApprovalRequest,
  type ApprovalRevision,
} from "@/registry/approval-step/approval-step";
import { focusRing } from "./ui";

/*
 * The hero preview, played like a short video. The real ApprovalStep is driven by props from one clock:
 * a $300 refund is blocked by policy, a pointer picks "Change to $200", the new revision is approved and
 * the receipt shows the refund was sent. While it plays the scene is decoration (aria-hidden and inert).
 *
 * Pressing the card (or "Try it yourself") stops the loop and hands the card over: the same ApprovalStep,
 * now live, with Reject, Send to a manager, Change to $200, Edit and Approve all working. "Start over"
 * goes back to the loop.
 *
 * The server HTML, the no-JS view and the reduced-motion view are all one still frame: the messages and the
 * blocked card. After hydration the loop starts from that same frame, so nothing jumps or flashes.
 */

const CUSTOMER = "My lamp arrived broken. Can I get my $300 back?";
const THINKING = "Checking order #48213 and the refund policy…";
const REPLY = "I'm sorry about that. I checked order #48213: a $300 refund is over your limit, so I need your approval first.";

const rev1: ApprovalRequest = {
  id: "REQ-7781",
  revision: 1,
  title: "Refund $300.00 to Dana Ortiz",
  actionLabel: "Refund $300",
  requester: "Support agent",
  reason: "Lamp arrived broken. You asked me to settle damage claims.",
  risk: "medium",
  fields: [
    { name: "amount", label: "Amount", value: "$300.00 USD", editable: { draft: "300.00", inputMode: "decimal" } },
    { name: "to", label: "Refund to", value: "Visa •••• 4417" },
  ],
  evidence: [{ tone: "block", title: "Over your $200 limit", text: "Refund policy v4, section 2.1: up to $200 per order.", source: "Refund policy v4", checkedAt: "10:42" }],
  blocked: "it is above the $200 policy limit, and approval can't override policy.",
  alternatives: [{ label: "Change to $200", draft: { amount: "200.00" } }],
};

/** Revision 2 for any amount the reviewer typed. Over $200 it is still blocked, as policy says. */
function revise(amount: string, revision = 2): ApprovalRequest {
  const n = Number.parseFloat(amount.replace(/[^0-9.]/g, ""));
  const ok = Number.isFinite(n) && n > 0 && n <= 200;
  const money = Number.isFinite(n) ? n.toFixed(2) : amount;
  const label = Number.isFinite(n) ? `$${Number.isInteger(n) ? n : money}` : amount;
  return {
    ...rev1,
    revision,
    title: `Refund $${money} to Dana Ortiz`,
    actionLabel: `Refund ${label}`,
    fields: [
      { name: "amount", label: "Amount", before: "$300.00", value: `$${money} USD`, editable: { draft: money, inputMode: "decimal" } },
      { name: "to", label: "Refund to", value: "Visa •••• 4417" },
    ],
    evidence: ok
      ? [{ tone: "ok", title: "Within policy", text: "Refund policy v4, section 2.1 · limit $200", checkedAt: "10:46" }]
      : rev1.evidence,
    blocked: ok ? undefined : rev1.blocked,
    alternatives: ok ? undefined : rev1.alternatives,
    previous: { revision: revision - 1, summary: revision === 2 ? "$300 refund" : "earlier amount", status: "replaced" },
  };
}

const rev2 = revise("200.00");

const decidedBy = { name: "you", at: "10:47" };
const queued: ApprovalExecution = { status: "queued", message: "The refund has not been sent yet." };
const running: ApprovalExecution = { status: "running", progress: { label: "Sending to Visa •••• 4417…", step: 2, of: 3 } };
const done: ApprovalExecution = { status: "done", message: "Refund sent at 10:47:12", facts: ["Processor ref RF-20931", "Refund email sent to Dana"], undo: "Can't be undone." };

/* The script, in ms from the start of one loop. */
const T = {
  message: 800,
  typing: 1700,
  reply: 2900,
  replyEnd: 4500,
  card: 5000,
  pointerIn: 7200,
  pointerAlt: 7300,
  pressAlt: 8100,
  rev2: 8500,
  pointerApprove: 9300,
  pressApprove: 10100,
  submitting: 10400,
  queued: 10900,
  running: 11700,
  done: 12900,
  pointerOut: 10900,
  fade: 15300,
  loop: 16000,
};
/** Where the loop starts after hydration: the still frame, with the blocked card showing. */
const START = 6000;

type Target = "start" | "alt" | "approve";
type Frame = {
  message: boolean;
  thinking: boolean;
  chars: number;
  card: "none" | "rev1" | "rev2";
  decision: ApprovalDecision;
  execution?: ApprovalExecution;
  pointer: Target | null;
  press: boolean;
  fading: boolean;
};

function frameAt(t: number): Frame {
  const chars = t < T.reply ? 0 : Math.min(REPLY.length, Math.round(((t - T.reply) / (T.replyEnd - T.reply)) * REPLY.length));
  const decision: ApprovalDecision = t >= T.queued ? "approved" : t >= T.submitting ? "submitting" : "pending";
  const execution = t >= T.done ? done : t >= T.running ? running : t >= T.queued ? queued : undefined;
  const pointer: Target | null = t >= T.pointerOut || t < T.pointerIn ? null : t >= T.pointerApprove ? "approve" : t >= T.pointerAlt ? "alt" : "start";
  return {
    message: t >= T.message,
    thinking: t >= T.typing && t < T.reply,
    chars,
    card: t >= T.rev2 ? "rev2" : t >= T.card ? "rev1" : "none",
    decision,
    execution,
    pointer,
    press: (t >= T.pressAlt && t < T.pressAlt + 250) || (t >= T.pressApprove && t < T.pressApprove + 250),
    fading: t >= T.fade,
  };
}

const key = (f: Frame) => [f.message, f.thinking, f.chars, f.card, f.decision, f.execution?.status, f.pointer, f.press, f.fading].join("|");

const still = frameAt(START);

/* Browser state the clock depends on, read without setState in effects. */
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const subscribeVisible = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

const noop = () => {};

/** The card once the visitor has taken it over. */
type Live = { request: ApprovalRequest; decision: ApprovalDecision; execution?: ApprovalExecution };

/** Where the hand-over starts: the request the loop was showing, still undecided. A finished loop starts at its receipt. */
function liveFrom(f: Frame): Live {
  if (f.card === "rev2" && f.decision !== "pending") return { request: rev2, decision: "approved", execution: done };
  return { request: f.card === "rev2" ? rev2 : rev1, decision: "pending" };
}

export function HeroLoop() {
  // false on the server and during hydration: the still frame, with no control.
  const motionOk = useSyncExternalStore(subscribeMotion, () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
  const pageVisible = useSyncExternalStore(subscribeVisible, () => !document.hidden, () => true);
  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [frame, setFrame] = useState<Frame>(still);
  // Counts loops so each one mounts a fresh card; true once the clock has moved, so entrances animate.
  const [cycle, setCycle] = useState(0);
  const [live, setLive] = useState(false);
  // Set once the visitor presses the card: the loop stops and the card is theirs.
  const [hand, setHand] = useState<Live | null>(null);
  const timers = useRef<number[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const time = useRef(START);

  const playing = motionOk && pageVisible && inView && !userPaused && !hand;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // One clock. It only moves while playing, so a pause holds the exact frame.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let shown = key(frameAt(time.current));
    const tick = (now: number) => {
      const next = time.current + Math.min(now - last, 100);
      last = now;
      if (next >= T.loop) setCycle((c) => c + 1);
      time.current = next % T.loop;
      const f = frameAt(time.current);
      const k = key(f);
      if (k !== shown) {
        shown = k;
        setLive(true);
        setFrame(f);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Reduced motion turned on mid-loop: go back to the still frame. Once handed over, the whole conversation shows.
  const looped = motionOk ? frame : still;
  const f: Frame = hand ? { ...looped, message: true, thinking: false, chars: REPLY.length, card: "rev1", pointer: null, press: false, fading: false } : looped;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const clearLater = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  /** Take the card over, then pass the press on to whatever was under the pointer, so one click does what it says. */
  const takeOver = (point?: { x: number; y: number }) => {
    setHand(liveFrom(looped));
    if (!point) {
      requestAnimationFrame(() => cardRef.current?.querySelector<HTMLElement>("h2, h3, [tabindex], button")?.focus());
      return;
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.elementFromPoint(point.x, point.y)?.closest<HTMLElement>("button, input, textarea, [role=radio], [role=checkbox]");
        if (el && cardRef.current?.contains(el)) {
          el.focus();
          el.click();
        }
      }),
    );
  };

  const startOver = () => {
    clearLater();
    setHand(null);
    setUserPaused(false);
    time.current = 0;
    setCycle((c) => c + 1);
    setFrame(frameAt(0));
  };

  const decide = (next: Partial<Live>) => setHand((h) => (h ? { ...h, ...next } : h));
  const onApprove = () => {
    decide({ decision: "submitting" });
    later(500, () => decide({ decision: "approved", execution: queued }));
    later(1300, () => decide({ execution: running }));
    later(2600, () => decide({ execution: done }));
  };
  const onRevise = (r: ApprovalRevision) => {
    clearLater();
    setHand((h) => (h ? { request: revise(r.values.amount ?? "200.00", h.request.revision + 1), decision: "pending" } : h));
  };

  // Move the pointer (and the press ring) to the button it points at. The buttons wrap on phones, so measure.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const pointer = pointerRef.current;
    const ring = ringRef.current;
    if (!stage || !pointer || !ring || !f.pointer) return;
    const s = stage.getBoundingClientRect();
    let x = s.width * 0.72;
    let y = s.height - 48;
    let target: DOMRect | null = null;
    if (f.pointer !== "start") {
      const label = f.pointer === "alt" ? "Change to $200" : "Refund $200";
      const btn = Array.from(cardRef.current?.querySelectorAll("button") ?? []).find((b) => b.textContent?.trim() === label);
      // The button is gone (the revision replaced it): leave the pointer where it is.
      if (!btn) return;
      target = btn.getBoundingClientRect();
      x = target.left - s.left + target.width * 0.6;
      y = target.top - s.top + target.height * 0.62;
    }
    pointer.style.transition = f.pointer === "start" ? "none" : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms";
    pointer.style.transform = `translate(${x}px, ${y}px) scale(${f.press ? 0.86 : 1})`;
    if (target) {
      ring.style.left = `${target.left - s.left - 3}px`;
      ring.style.top = `${target.top - s.top - 3}px`;
      ring.style.width = `${target.width + 6}px`;
      ring.style.height = `${target.height + 6}px`;
    }
  }, [f.pointer, f.press, f.card]);

  // When the conversation grows past the message box (the receipt, or a phone), scroll it up, as a real chat would.
  useEffect(() => {
    const view = viewRef.current;
    const chat = chatRef.current;
    if (!view || !chat) return;
    const fit = () => {
      const over = Math.max(0, chat.scrollHeight - view.clientHeight);
      chat.style.transition = "translate 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms";
      chat.style.translate = over ? `0 ${-over}px` : "";
    };
    const ro = new ResizeObserver(fit);
    ro.observe(chat);
    ro.observe(view);
    return () => ro.disconnect();
  }, []);

  const enter = (on: boolean) => (live && on ? { opacity: 0, y: 8 } : false);

  return (
    <div className="relative">
      <p className="sr-only">
        {hand
          ? "The approval card below is live: try rejecting, sending to a manager, changing the amount or approving. Nothing real happens."
          : "Animated preview: a support agent asks to refund $300, policy blocks it, the reviewer changes it to $200, approves the new revision, and the card shows the refund was sent."}
      </p>

      <div
        ref={stageRef}
        className={`relative h-[760px] overflow-hidden rounded-2xl border border-border bg-background shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:h-[720px] ${hand ? "" : "select-none"} ${playing ? "" : "[&_*]:[animation-play-state:paused]"}`}
      >
        <div className="grid h-full md:grid-cols-[200px_1fr] lg:grid-cols-[200px_1fr_260px]">
          <div aria-hidden className="hidden border-r border-border/60 bg-muted/30 p-4 md:block">
            <p className="mb-3.5 text-[13px] font-semibold">Helpdesk</p>
            <Skeleton w="80%" />
            <Skeleton w="60%" />
            <Skeleton w="70%" />
            <Skeleton w="50%" />
            <p className="mt-6 rounded-lg bg-muted px-2 py-2 text-xs">Dana Ortiz · #48213</p>
            <Skeleton w="65%" />
          </div>

          <div className="flex min-h-0 min-w-0 flex-col px-3 pt-4 text-[13px] leading-normal sm:px-5">
            <div ref={viewRef} className="relative min-h-0 flex-1 overflow-hidden">
              <div ref={chatRef} className={`flex flex-col gap-2.5 pb-3 ${f.fading ? "opacity-0" : "opacity-100"}`}>
                <div aria-hidden={!hand} className="flex flex-col gap-2.5">
                  {f.message && (
                    <motion.div initial={enter(true)} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }} className="flex justify-end">
                      <p className="max-w-[80%] rounded-[14px] bg-muted px-3 py-2 sm:max-w-[62%]">{CUSTOMER}</p>
                    </motion.div>
                  )}
                  {(f.thinking || f.chars > 0) && (
                    <motion.div initial={enter(true)} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="max-w-[90%]">
                      <p className="text-xs font-semibold">Support agent</p>
                      {f.thinking ? (
                        <p className="mt-1 flex items-center gap-[7px] text-muted-foreground">
                          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
                            <circle cx="7" cy="7" r="5.5" fill="none" className="stroke-primary/20" strokeWidth="1.6" />
                            <path d="M7 1.5a5.5 5.5 0 0 1 5.5 5.5" fill="none" className="origin-center stroke-primary motion-safe:animate-spin" strokeWidth="1.6" />
                          </svg>
                          {THINKING}
                        </p>
                      ) : (
                        <p className="mt-1">{REPLY.slice(0, f.chars)}</p>
                      )}
                    </motion.div>
                  )}
                </div>

                <div ref={cardRef} className="relative">
                  {(hand || f.card !== "none") && (
                    <div aria-hidden={!hand} inert={!hand}>
                      <ApprovalStep
                        key={cycle}
                        request={hand ? hand.request : f.card === "rev2" ? rev2 : rev1}
                        decision={hand ? hand.decision : f.decision}
                        execution={hand ? hand.execution : f.execution}
                        decidedBy={(hand ? hand.decision : f.decision) === "approved" ? decidedBy : undefined}
                        className="shadow-[0_1px_2px_rgba(16,16,20,0.04),0_6px_16px_-10px_rgba(16,16,20,0.18)]"
                        onApprove={hand ? onApprove : noop}
                        onReject={hand ? () => decide({ decision: "rejected" }) : noop}
                        onRevise={hand ? onRevise : noop}
                        onRoute={hand ? (hand.request.revision === 1 && hand.decision === "pending" ? () => decide({ decision: "routed" }) : undefined) : f.card === "rev1" ? noop : undefined}
                        onWithdraw={hand ? () => decide({ decision: "pending" }) : undefined}
                        routeLabel="Send to a manager"
                      />
                    </div>
                  )}
                  {/* While the loop plays, the card is a picture: one press takes it over and does what was pressed. */}
                  {!hand && f.card !== "none" && (
                    <button
                      type="button"
                      aria-label="Try the approval card yourself"
                      onClick={(e) => takeOver(e.detail > 0 ? { x: e.clientX, y: e.clientY } : undefined)}
                      className={`absolute inset-0 cursor-pointer rounded-2xl ${focusRing}`}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* A message box, as in a real helpdesk. It is part of the picture, so it doesn't take input. */}
            <div aria-hidden className="shrink-0 pb-3 pt-1">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-background py-1.5 pl-3 pr-1.5 shadow-[0_1px_2px_rgba(16,16,20,0.04)]">
                <span className="min-w-0 flex-1 truncate text-muted-foreground">Message the agent…</span>
                <span className="grid size-[30px] place-items-center rounded-lg bg-foreground text-background">
                  <ArrowUp size={14} strokeWidth={2.2} />
                </span>
              </div>
            </div>
          </div>

          <div aria-hidden className="hidden border-l border-border/60 bg-muted/30 p-4 text-xs leading-[1.45] lg:block">
            <p className="mb-2.5 font-semibold">Order #48213</p>
            <div className="rounded-lg border border-border/60 bg-background px-2.5 py-2">
              <p className="font-medium">Floor lamp, brass</p>
              <p className="text-muted-foreground">Qty 1 · $300.00</p>
            </div>
            <dl className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-1.5">
              <dt className="text-muted-foreground">Customer</dt>
              <dd className="text-right">Dana Ortiz</dd>
              <dt className="text-muted-foreground">Paid</dt>
              <dd className="text-right">2 Dec · Visa •••• 4417</dd>
              <dt className="text-muted-foreground">Delivered</dt>
              <dd className="text-right">28 Dec</dd>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="text-right font-medium text-warning">Damage claim open</dd>
            </dl>
            <div className="mt-3 border-t border-border/60 pt-2.5">
              <p className="mb-1 text-[11.5px] text-muted-foreground">Activity</p>
              <p>Photo of broken base added</p>
              <p className="text-[11.5px] text-muted-foreground">Today, 10:38</p>
              <p className="mt-1.5">Refund requested in chat</p>
              <p className="text-[11.5px] text-muted-foreground">Today, 10:41</p>
            </div>
          </div>
        </div>

        {/* The press ring and the pointer: positioned from the measured button. */}
        <div
          ref={ringRef}
          aria-hidden
          className={`pointer-events-none absolute rounded-[11px] ring-2 ring-primary/60 motion-safe:transition-opacity motion-safe:duration-200 ${f.press ? "opacity-100" : "opacity-0"}`}
        />
        <div ref={pointerRef} aria-hidden className={`pointer-events-none absolute left-0 top-0 ${f.pointer ? "opacity-100" : "opacity-0"}`}>
          <MousePointer2 size={22} className="fill-foreground text-background drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]" strokeWidth={1.5} />
        </div>
      </div>

      {/* On phones the controls sit in a reserved row under the stage, so they never cover the chat. */}
      <div className="flex h-11 items-center justify-end gap-2 pt-2 sm:absolute sm:right-2.5 sm:top-2.5 sm:h-auto sm:pt-0 lg:bottom-3 lg:right-3 lg:top-auto">
        {hand ? (
          <button
            type="button"
            onClick={startOver}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background/90 px-3 text-xs font-medium shadow-sm backdrop-blur hover:bg-muted pointer-coarse:h-11 ${focusRing}`}
          >
            <RotateCcw size={13} aria-hidden /> Start over
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => takeOver()}
              className={`inline-flex h-8 items-center rounded-full border border-border bg-background/90 px-3 text-xs font-medium shadow-sm backdrop-blur hover:bg-muted pointer-coarse:h-11 ${focusRing}`}
            >
              Try it yourself
            </button>
            {motionOk && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play the preview" : "Pause the preview"}
                className={`inline-flex size-8 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm backdrop-blur hover:bg-muted pointer-coarse:size-11 ${focusRing}`}
              >
                {userPaused ? <Play size={14} aria-hidden className="translate-x-px" /> : <Pause size={14} aria-hidden />}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Skeleton({ w, first }: { w: string; first?: boolean }) {
  return <div className={`h-2.5 rounded-md bg-border/70 ${first ? "" : "mt-3"}`} style={{ width: w }} />;
}
