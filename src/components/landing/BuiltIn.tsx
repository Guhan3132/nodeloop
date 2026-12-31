"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { INSTALL_COMMAND } from "./content";

/*
 * "03 · Built in": a 2×2 bento of white mini UIs on pastel tiles, with the Nodeloop mark where the four tiles meet.
 * Each tile loops a small animation while the grid is on screen (data-live), and the centre badge pops in the first
 * time it scrolls into view (data-play). Both are CSS in globals.css under .bento, and off with reduced motion.
 * The visuals are decorative: each tile's heading and text carry the meaning.
 */

const tile = "relative flex min-h-[300px] flex-col overflow-hidden rounded-[24px] border border-white/70 p-6 sm:p-7 lg:min-h-0";
const card = "rounded-2xl border border-[#ececef] bg-white shadow-[0_1px_2px_rgba(16,16,20,.04),0_14px_30px_-18px_rgba(16,16,20,.22)]";
const chip = "rounded-full bg-white px-[9px] py-[3px] text-[11px] text-[#3a3a40]";
const swatches = ["#2563eb", "#0f7a55", "#c4621f", "#7c3aed"];

function TileText({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-auto pt-6">
      <h3 className="text-[19px] font-semibold tracking-[-0.01em] sm:text-[21px]">{title}</h3>
      <p className="mt-1.5 max-w-[340px] text-[14.5px] leading-normal text-muted-foreground">{body}</p>
    </div>
  );
}

export function BuiltIn() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Hide the badge only once script runs, so it is never lost without JavaScript.
    el.dataset.armed = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.play = "";
          el.dataset.live = "";
        } else {
          delete el.dataset.live;
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="bento relative mt-8 grid gap-4 lg:grid-cols-2 lg:grid-rows-[320px_320px]">
      {/* Light and dark */}
      <div className={`${tile} bg-[linear-gradient(160deg,#e8f0ff_0%,#f4f7ff_60%,#fbfcff_100%)]`}>
        <div aria-hidden className="flex items-start justify-end gap-3">
          <div className={`${card} min-w-0 flex-1 px-3.5 py-3 sm:max-w-[230px]`}>
            <p className="text-[11.5px] text-[#66666e]">Appearance</p>
            <div className="bn-tint relative mt-2 h-[34px] w-16 rounded-full border border-[#ececef] bg-[#f6f6f7]">
              <div className={`bn-theme absolute left-[3px] top-[3px] grid size-[26px] place-items-center rounded-full bg-white shadow-[0_1px_3px_rgba(16,16,20,.18)]`}>
                <svg className="bn-sun absolute" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c4621f" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
                <svg className="bn-moon absolute opacity-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                </svg>
              </div>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="bn-pop inline-flex items-center gap-1 rounded-full bg-[#e7f5ee] px-[9px] py-[3px] font-semibold text-[#0b6b4a]">✓ 4.5:1 contrast</span>
              <span className="text-muted-foreground">both themes</span>
            </p>
          </div>
          <div className={`${card} hidden min-w-0 flex-1 p-3.5 sm:block sm:max-w-[230px]`}>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8a3d0f]">
              <span className="size-[7px] rounded-full bg-[#c4621f]" />
              Needs your approval
            </p>
            <p className="mt-2 text-[13.5px] font-semibold">Refund $200.00 to Dana</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-1 text-[11.5px]">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="text-right">$200.00</dd>
              <dt className="text-muted-foreground">To</dt>
              <dd className="text-right">Visa •••• 4417</dd>
            </dl>
            <div className="mt-3 flex gap-1.5 text-[11.5px]">
              <span className="grid h-7 flex-1 place-items-center rounded-lg border border-[#e1e1e6]">Reject</span>
              <span className="grid h-7 flex-1 place-items-center rounded-lg bg-[#2563eb] font-semibold text-white">Approve</span>
            </div>
          </div>
        </div>
        <TileText title="Light and dark" body="Every component ships both themes, each checked at 4.5:1 contrast." />
      </div>

      {/* Your brand colour */}
      <div className={`${tile} bg-[linear-gradient(165deg,#ffeee6_0%,#fff5f0_60%,#fffaf7_100%)]`}>
        <div aria-hidden className={`${card} px-4 py-3.5`}>
          <p className="text-[11.5px] text-[#66666e]">Brand colour</p>
          <div className="relative mt-2.5 flex gap-[9px]">
            {swatches.map((c) => (
              <span key={c} className="size-[26px] flex-none rounded-full" style={{ background: c }} />
            ))}
            <span className="bn-ring absolute -left-1 -top-1 size-[34px] rounded-full border-2 border-[#111113]" />
          </div>
          <div className="relative mt-3 h-7 rounded-lg bg-[#f6f6f7] font-mono text-xs text-[#3a3a40]">
            {swatches.map((c, i) => (
              <span key={c} className={`bn-h${i + 1} absolute left-2.5 top-1.5 ${i ? "opacity-0" : ""}`}>
                --brand: {c}
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex gap-1.5 text-[11.5px]">
            <span className="grid h-[26px] place-items-center rounded-lg border border-[#e1e1e6] px-2.5">Reject</span>
            <span className="bn-brand grid h-[26px] place-items-center rounded-lg bg-[#2563eb] px-3 font-semibold text-white">Approve</span>
          </div>
        </div>
        <TileText title="Your brand colour" body="One hex re-themes every card. Your font is kept." />
      </div>

      {/* Accessible */}
      <div className={`${tile} bg-[linear-gradient(165deg,#f1ebff_0%,#f7f3ff_60%,#fcfaff_100%)]`}>
        <div aria-hidden className={`${card} p-4 lg:mr-10`}>
          <div className="flex items-center gap-2.5">
            <span className="bn-key rounded-[7px] border border-b-2 border-[#e1e1e6] bg-white px-[9px] py-1 font-mono text-xs text-[#3a3a40]">Tab</span>
            <div className="relative flex gap-2 text-xs">
              <span className="bn-focus absolute -top-1 left-[80px] h-[38px] w-[84px] rounded-[11px] border-2 border-[#2563eb] shadow-[0_0_0_3px_#dbe6fd]" />
              <span className="grid h-[30px] w-[72px] place-items-center rounded-lg border border-[#e1e1e6]">Reject</span>
              <span className="bn-press grid h-[30px] w-[84px] place-items-center rounded-lg bg-[#2563eb] font-semibold text-white">Approve</span>
            </div>
          </div>
          <p className="bn-sr mt-3 flex items-center gap-[7px] rounded-lg bg-[#f6f6f7] px-[9px] py-1.5 text-[11.5px] text-[#3a3a40]">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#66666e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H2v6h4l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            </svg>
            &ldquo;Approved. Refund queued.&rdquo;
          </p>
        </div>
        <div aria-hidden className="mt-2.5 flex flex-wrap gap-1.5">
          <span className={chip}>Screen reader</span>
          <span className={chip}>Reduced motion</span>
          <span className={chip}>400% zoom</span>
        </div>
        <TileText title="Accessible" body="Keyboard, screen reader and reduced motion, tested with axe and Playwright." />
      </div>

      {/* Copy, don't depend */}
      <div className={`${tile} bg-[linear-gradient(160deg,#e6f6ee_0%,#f2faf6_60%,#fafdfb_100%)]`}>
        <div aria-hidden className={`${card} w-full max-w-[460px] self-end overflow-hidden lg:mt-5`}>
          <div className="flex items-center gap-1.5 border-b border-[#f0f0f2] px-3.5 py-[9px] text-[11px] text-[#66666e]">
            <span className="size-[9px] rounded-full bg-[#ececef]" />
            <span className="size-[9px] rounded-full bg-[#ececef]" />
            <span className="size-[9px] rounded-full bg-[#ececef]" />
            <span className="ml-2 font-mono">terminal</span>
          </div>
          <div className="min-h-[94px] overflow-hidden px-3.5 py-3 font-mono text-xs leading-[1.75] text-[#3a3a40]">
            <p className="flex gap-2">
              <span className="text-[#0b6b4a]">$</span>
              <span className="bn-l1 break-all">{INSTALL_COMMAND}</span>
            </p>
            <p className="bn-l2 text-[#66666e]">Installing into your repo…</p>
            <p className="bn-l3 text-[#0b6b4a]">✓ components/ui/approval-step.tsx</p>
            <p className="bn-l4 text-[#66666e]">Done. No runtime package added.</p>
          </div>
        </div>
        <TileText title="Copy, don't depend" body="One shadcn command puts the source in your repo. MIT, no runtime package." />
      </div>

      {/* The mark where the four tiles meet. */}
      <div
        aria-hidden
        className="bn-badge absolute left-1/2 top-1/2 z-[2] -ml-[38px] -mt-[38px] hidden size-[76px] place-items-center rounded-full border border-[#ececef] bg-white text-[#111113] shadow-[0_0_0_8px_rgba(255,255,255,.85),0_18px_36px_-14px_rgba(16,16,20,.3)] lg:grid"
      >
        <Logo size={40} className="bn-logo" />
      </div>
    </div>
  );
}
