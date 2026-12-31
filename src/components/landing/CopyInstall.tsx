"use client";

import { useEffect, useState } from "react";
import { INSTALL_COMMAND } from "./content";

/** Copies the shadcn install command. The result is announced politely for screen readers. */
export function CopyInstall({ className, label = "Copy install" }: { className: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <button type="button" onClick={copy} className={className} title={INSTALL_COMMAND}>
        {state === "copied" ? "Copied" : label}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Install command copied" : state === "failed" ? `Copy failed. The command is ${INSTALL_COMMAND}` : ""}
      </span>
    </>
  );
}
