"use client";

import { Check, Copy, Monitor, Moon, Smartphone, Sun } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { tool, toolDark, toolIcon } from "./styles";

const seg = "inline-flex rounded-[9px] bg-muted p-0.5";
const segBtn =
  "inline-flex h-6 items-center gap-1 rounded-[7px] px-2 text-xs pointer-coarse:min-h-10 focus-visible:outline-2 focus-visible:outline-primary";
const segOn = "bg-card font-medium text-foreground shadow-sm";
const segOff = "text-muted-foreground hover:text-foreground";

function legacyCopy(text: string) {
  const active = document.activeElement as HTMLElement | null;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  active?.focus();
  return ok;
}

/** Copies text, shows "Copied" for two seconds and announces it once. */
export function CopyButton({ text, label = "Copy", what, className }: { text: string; label?: string; what?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      // Clipboard permission denied (embedded frames, some browsers): fall back to a selected textarea.
      setState(legacyCopy(text) ? "done" : "error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };

  return (
    <>
      <button type="button" onClick={copy} aria-label={what ? `${label} ${what}` : undefined} className={className ?? tool}>
        {state === "done" ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
        {state === "done" ? "Copied" : state === "error" ? "Copy failed" : label}
      </button>
      <span role="status" className="sr-only">
        {state === "done" ? `Copied ${what ?? ""}`.trim() : state === "error" ? "Copy failed. Select the text and copy it by hand." : ""}
      </span>
    </>
  );
}

export type StageTab = { id: string; label: string };

/**
 * The Patterns preview stage: a light grey surface with the component in the middle, the tools at the
 * top right and the state tabs as a pill row at the bottom.
 * - The moon switches only the component, through a scoped `dark` class on its wrapper.
 * - Phone narrows a real container to 375px, so the component reflows as it would on a phone.
 * - Copy copies `code`, the same file the registry ships.
 */
export function Stage({
  code,
  copyWhat = "component source",
  tabs,
  tab,
  onTab,
  children,
}: {
  code: string;
  copyWhat?: string;
  tabs?: StageTab[];
  tab?: string;
  onTab?: (id: string) => void;
  children: ReactNode;
}) {
  const [dark, setDark] = useState(false);
  const [phone, setPhone] = useState(false);
  const base = useId();
  const index = tabs?.findIndex((t) => t.id === tab) ?? -1;

  const onKey = (e: KeyboardEvent) => {
    if (!tabs || !onTab) return;
    const last = tabs.length - 1;
    const next =
      e.key === "ArrowRight" ? (index + 1) % tabs.length : e.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    onTab(tabs[next].id);
    document.getElementById(`${base}-${tabs[next].id}`)?.focus();
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/60 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          aria-pressed={dark}
          aria-label="Dark mode for this component"
          title={dark ? "Switch the component to light" : "Switch the component to dark"}
          onClick={() => setDark((d) => !d)}
          className={toolIcon}
        >
          {dark ? <Sun size={14} aria-hidden /> : <Moon size={14} aria-hidden />}
        </button>
        <div role="group" aria-label="Preview size" className={seg}>
          <button type="button" aria-pressed={!phone} aria-label="Desktop" title="Desktop" onClick={() => setPhone(false)} className={cn(segBtn, phone ? segOff : segOn)}>
            <Monitor size={14} aria-hidden />
          </button>
          <button type="button" aria-pressed={phone} aria-label="Phone" title="Phone" onClick={() => setPhone(true)} className={cn(segBtn, phone ? segOn : segOff)}>
            <Smartphone size={14} aria-hidden />
          </button>
        </div>
        <CopyButton text={code} what={copyWhat} className={toolDark} />
      </div>

      <div
        id={`${base}-panel`}
        role={tabs ? "tabpanel" : undefined}
        aria-labelledby={tabs && tab ? `${base}-${tab}` : undefined}
        className="flex min-h-[22rem] justify-center px-0 py-4 sm:px-4 sm:py-8"
      >
        <div
          data-testid="stage-component"
          className={cn(
            "max-w-full text-foreground",
            dark ? "dark" : "light",
            phone ? "w-[375px] rounded-[2rem] border-[6px] border-zinc-900 bg-background p-3 shadow-xl" : "w-full max-w-[540px]",
            dark && !phone && "rounded-2xl bg-background p-4",
          )}
        >
          {children}
        </div>
      </div>

      {tabs && (
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="States"
            onKeyDown={onKey}
            className="flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-muted p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                id={`${base}-${t.id}`}
                type="button"
                role="tab"
                aria-selected={t.id === tab}
                aria-controls={`${base}-panel`}
                tabIndex={t.id === tab ? 0 : -1}
                onClick={() => onTab?.(t.id)}
                className={cn(
                  "h-6 shrink-0 whitespace-nowrap rounded-full px-2.5 text-xs pointer-coarse:min-h-10 focus-visible:outline-2 focus-visible:outline-primary",
                  t.id === tab ? "bg-card font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
