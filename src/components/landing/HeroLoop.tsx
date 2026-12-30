"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { MousePointer2, Pause, Play } from "lucide-react";
import { ApprovalStep, type ApprovalDecision, type ApprovalExecution, type ApprovalRequest } from "@/registry/approval-step/approval-step";
import { focusRing } from "./ui";

/*
 * The hero preview, played like a short video. The real ApprovalStep is driven by props from one clock:
 * a $300 refund is blocked by policy, a pointer picks "Change to $200", the new revision is approved and
 * the receipt shows the refund was sent. The scene is decoration (aria-hidden and inert); the sr-only
 * sentence and the pause button sit outside it.
 *
 * The server HTML, the no-JS view and the reduced-motion view are all one still frame: the messages and the
 * blocked card. After hydration the loop starts from that same frame, so nothing jumps or flashes.
 */

const CUSTOMER = "My lamp arrived broken. Can I get my $300 back?";
const REPLY = "I'm sorry about that. I'm checking this with a teammate now.";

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
  evidence: [{ tone: "block", title: "Over your $200 limit", text: "Refund policy v4 §2.1: up to $200 per order.", source: "Refund policy v4", checkedAt: "10:42" }],
  blocked: "it is above the $200 policy limit, and approval can't override policy.",
  alternatives: [{ label: "Change to $200", draft: { amount: "200.00" } }],
};

const rev2: ApprovalRequest = {
  ...rev1,
  revision: 2,
  title: "Refund $200.00 to Dana Ortiz",
  actionLabel: "Refund $200",
  fields: [
    { name: "amount", label: "Amount", before: "$300.00", value: "$200.00 USD" },
    { name: "to", label: "Refund to", value: "Visa •••• 4417" },
  ],
  evidence: [{ tone: "ok", title: "Within policy", text: "Refund policy v4 §2.1 · limit $200", checkedAt: "10:46" }],
  blocked: undefined,
  alternatives: undefined,
  previous: { revision: 1, summary: "$300 refund", status: "replaced" },
};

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
  typing: boolean;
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
    typing: t >= T.typing && t < T.reply,
    chars,
    card: t >= T.rev2 ? "rev2" : t >= T.card ? "rev1" : "none",
    decision,
    execution,
    pointer,
    press: (t >= T.pressAlt && t < T.pressAlt + 250) || (t >= T.pressApprove && t < T.pressApprove + 250),
    fading: t >= T.fade,
  };
}

const key = (f: Frame) => [f.message, f.typing, f.chars, f.card, f.decision, f.execution?.status, f.pointer, f.press, f.fading].join("|");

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

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const time = useRef(START);

  const playing = motionOk && pageVisible && inView && !userPaused;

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

  // Reduced motion turned on mid-loop: go back to the still frame.
  const f = motionOk ? frame : still;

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

  // When the card grows past the bottom (the receipt on a phone), scroll the chat up, as a real chat would.
  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    const chat = chatRef.current;
    if (!stage || !card || !chat) return;
    const fit = () => {
      const over = Math.max(0, card.offsetTop + card.offsetHeight + 16 - stage.clientHeight);
      for (const el of [card, chat]) {
        el.style.transition = "translate 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms";
        el.style.translate = over ? `0 ${-over}px` : "";
      }
    };
    const ro = new ResizeObserver(fit);
    ro.observe(card);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const enter = (on: boolean) => (live && on ? { opacity: 0, y: 8 } : false);

  return (
    <div className="relative">
      <p className="sr-only">
        Animated preview: a support agent asks to refund $300, policy blocks it, the reviewer changes it to $200, approves the new revision, and the card shows the
        refund was sent.
      </p>

      <div
        ref={stageRef}
        aria-hidden
        inert
        className={`relative h-[760px] select-none overflow-hidden rounded-2xl border border-border bg-background shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:h-[720px] ${playing ? "" : "[&_*]:[animation-play-state:paused]"}`}
      >
        <div className="grid h-full md:grid-cols-[200px_1fr] lg:grid-cols-[200px_1fr_260px]">
          <div className="hidden border-r border-border/60 bg-muted/30 p-4 md:block">
            <p className="mb-3.5 text-[13px] font-semibold">Helpdesk</p>
            <Skeleton w="80%" />
            <Skeleton w="60%" />
            <Skeleton w="70%" />
            <Skeleton w="50%" />
            <p className="mt-6 rounded-lg bg-muted px-2 py-2 text-xs">Dana Ortiz · #48213</p>
            <Skeleton w="65%" />
          </div>
          <div ref={chatRef} className={`px-4 py-4 text-[13px] leading-normal sm:px-[22px] sm:py-[18px] ${f.fading ? "opacity-0" : "opacity-100"}`}>
            {f.message && (
              <motion.div initial={enter(true)} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }} className="flex justify-end">
                <p className="max-w-[80%] rounded-[14px] bg-muted px-3 py-2 sm:max-w-[62%]">{CUSTOMER}</p>
              </motion.div>
            )}
            {(f.typing || f.chars > 0) && (
              <motion.div initial={enter(true)} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="mt-3 max-w-[85%] sm:max-w-[80%]">
                <p className="text-xs font-semibold">Support agent</p>
                {f.typing ? (
                  <p className="mt-1.5 inline-flex h-[22px] items-center gap-1 rounded-full bg-muted px-2.5">
                    {[0, 160, 320].map((d) => (
                      <span key={d} className="size-1.5 animate-pulse rounded-full bg-muted-foreground/70" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </p>
                ) : (
                  <p className="mt-1">{REPLY.slice(0, f.chars)}</p>
                )}
              </motion.div>
            )}
          </div>
          <div className="hidden border-l border-border/60 bg-muted/30 p-4 lg:block">
            <p className="mb-2.5 text-xs font-semibold">Order #48213</p>
            <Skeleton w="90%" first />
            <Skeleton w="70%" />
            <Skeleton w="80%" />
          </div>
        </div>

        <div
          ref={cardRef}
          className={`absolute inset-x-2 top-[150px] mx-auto sm:inset-x-6 sm:top-[156px] sm:max-w-[620px] xl:top-[124px] ${f.fading ? "opacity-0" : "opacity-100"}`}
        >
          {f.card !== "none" && (
            <ApprovalStep
              key={cycle}
              request={f.card === "rev2" ? rev2 : rev1}
              decision={f.decision}
              execution={f.execution}
              decidedBy={f.decision === "approved" ? decidedBy : undefined}
              className="shadow-[0_1px_2px_rgba(16,16,20,0.04),0_18px_40px_-18px_rgba(16,16,20,0.22)]"
              onApprove={noop}
              onReject={noop}
              onRevise={noop}
              onRoute={f.card === "rev1" ? noop : undefined}
              routeLabel="Send to a manager"
            />
          )}
        </div>

        {/* The press ring and the pointer: positioned from the measured button. */}
        <div
          ref={ringRef}
          className={`pointer-events-none absolute rounded-[11px] ring-2 ring-primary/60 motion-safe:transition-opacity motion-safe:duration-200 ${f.press ? "opacity-100" : "opacity-0"}`}
        />
        <div ref={pointerRef} className={`pointer-events-none absolute left-0 top-0 ${f.pointer ? "opacity-100" : "opacity-0"}`}>
          <MousePointer2 size={22} className="fill-foreground text-background drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]" strokeWidth={1.5} />
        </div>
      </div>

      {/* On phones the control sits in a reserved row under the stage, so it never covers the chat. */}
      <div className="flex h-11 justify-end pt-2 sm:contents">
      {motionOk && (
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Play the preview" : "Pause the preview"}
          className={`inline-flex sm:absolute sm:right-2.5 sm:top-2.5 size-8 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm backdrop-blur hover:bg-muted pointer-coarse:size-11 ${focusRing}`}
        >
          {userPaused ? <Play size={14} aria-hidden className="translate-x-px" /> : <Pause size={14} aria-hidden />}
        </button>
      )}
      </div>
    </div>
  );
}

function Skeleton({ w, first }: { w: string; first?: boolean }) {
  return <div className={`h-2.5 rounded-md bg-border/70 ${first ? "" : "mt-3"}`} style={{ width: w }} />;
}
