"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { ApprovalStep } from "@/registry/approval-step/approval-step";
import { ConfidenceBadge } from "@/registry/confidence-badge/confidence-badge";
import { StreamingResponse } from "@/registry/streaming-response/streaming-response";
import { ToolTimeline } from "@/registry/tool-timeline/tool-timeline";

const scenarios = [
  { id: "stream", label: "Fails mid-stream", pattern: "Streaming response" },
  { id: "destructive", label: "Destructive action", pattern: "Approval step" },
  { id: "confidence", label: "Low confidence", pattern: "Confidence badge" },
  { id: "timeout", label: "A tool times out", pattern: "Tool-call timeline" },
] as const;

type Id = (typeof scenarios)[number]["id"];

/** For the two components that don't draw their own card. */
const card = "rounded-xl border border-border bg-background p-5 sm:p-6";

function Scenario({ id }: { id: Id }) {
  const [approval, setApproval] = useState<"pending" | "approved" | "rejected">("pending");
  switch (id) {
    case "stream":
      return (
        <StreamingResponse
          text="Lisbon in mid-November is mild, with highs around 18°C. For a team of eight, the Alfama district has"
          status="error"
          errorMessage="The connection dropped."
          onRegenerate={() => {}}
        />
      );
    case "destructive":
      return (
        <ApprovalStep
          title="Delete 214 drafts"
          description="Removes them for everyone on the team."
          risk="high"
          details={["Folder: Shared drafts", "Items: 214"]}
          state={approval}
          autoFocus={false}
          onApprove={() => setApproval("approved")}
          onReject={() => setApproval("rejected")}
        />
      );
    case "confidence":
      return (
        <div className={card}>
          <p className="mb-3 text-[15px]">The venue opens at 9am on weekdays.</p>
          <ConfidenceBadge value={0.41} reason="Only one source mentions the new opening hours, and it is a year old." />
        </div>
      );
    case "timeout":
      return (
        <div className={card}>
        <ToolTimeline
          steps={[
            { id: "t1", name: "search_venues", args: '{ city: "Lisbon" }', status: "failed", summary: "Venue API timed out after 10s" },
            { id: "t2", name: "search_venues", args: '{ source: "backup" }', status: "running" },
          ]}
        />
        </div>
      );
  }
}

/** One big product shot with scenario tabs: each tab is a real component in its bad state. */
export function FailureStates() {
  const [active, setActive] = useState<Id>("stream");
  const base = useId();

  return (
    <div>
      <div role="tablist" aria-label="Failure scenarios" className="flex flex-wrap justify-center gap-2">
        {scenarios.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`${base}-tab-${s.id}`}
            aria-selected={active === s.id}
            aria-controls={`${base}-panel`}
            onClick={() => setActive(s.id)}
            className={cn(
              "h-9 rounded-full border px-4 text-sm transition-colors pointer-coarse:h-11",
              active === s.id ? "border-foreground bg-foreground text-background" : "border-border bg-background hover:bg-foreground/5",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${active}`}
        className="mt-7 rounded-2xl border border-border bg-muted/40 px-5 py-12 sm:px-14 sm:py-16"
      >
        <div className="mx-auto max-w-xl text-left">
          <Scenario key={active} id={active} />
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          {scenarios.find((s) => s.id === active)!.pattern}, scripted. No API key needed.
        </p>
      </div>
    </div>
  );
}
