import axe from "axe-core";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { AgentMemory } from "@/registry/agent-memory/agent-memory";
import { ApprovalStep } from "@/registry/approval-step/approval-step";
import { Citations } from "@/registry/citations/citations";
import { ConfidenceBadge } from "@/registry/confidence-badge/confidence-badge";
import { ErrorRecovery } from "@/registry/error-recovery/error-recovery";
import { ChatThread, FeedbackThumbs } from "@/registry/chat-thread/chat-thread";
import { PromptComposer } from "@/registry/prompt-composer/prompt-composer";
import { StreamingResponse } from "@/registry/streaming-response/streaming-response";
import { ToolTimeline } from "@/registry/tool-timeline/tool-timeline";
import { HumanHandoff } from "@/registry/human-handoff/human-handoff";
import { PlanPreview } from "@/registry/plan-preview/plan-preview";
import { WhyThisAnswer } from "@/registry/citations/citations";

/** Structure and ARIA checks. Colour contrast needs real layout, so it is checked in the browser instead. */
async function violations(ui: ReactElement) {
  const { container } = render(ui);
  const result = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  return result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`);
}

const noop = () => {};
const cases: [string, ReactElement][] = [
  ["error recovery", <ErrorRecovery key="a" kind="rate-limit" title="Too many requests" message="Try again shortly." kept={["Your question"]} retryAfter={6} onRetry={noop} alternative={{ label: "Keep what I have", onClick: noop }} details="HTTP 429" />],
  ["error recovery (refusal)", <ErrorRecovery key="b" kind="refusal" title="Can't help" message="Not possible." alternative={{ label: "Rephrase", onClick: noop }} />],
  ["agent memory", <AgentMemory key="c" items={[{ id: "1", text: "You prefer window seats", source: "From your chat" }]} suggestion={{ id: "s", text: "You are vegetarian", source: "This chat" }} onToggle={noop} onEdit={noop} onForget={noop} />],
  ["human hand-off (offer)", <HumanHandoff key="d" state="offer" summary={["Your question"]} onRequest={noop} onDecline={noop} />],
  ["human hand-off (waiting)", <HumanHandoff key="e" state="waiting" position={2} etaMinutes={3} onCancel={noop} onFallback={noop} />],
  ["citations", <Citations key="f" text="Costs $3,000 [1]. Rises in peak season [?]." sources={[{ id: 1, title: "Budgets", url: "https://example.com", quote: "About $3,000." }]} />],
  ["approval step (blocked by policy)", <ApprovalStep key="g" request={{ id: "r", revision: 1, title: "Refund $300", actionLabel: "Refund $300", risk: "medium", fields: [{ name: "amount", label: "Amount", value: "$300.00", editable: { draft: "300" } }], evidence: [{ tone: "block", title: "Over limit", text: "Up to $200.", checkedAt: "10:42" }], blocked: "above the limit.", alternatives: [{ label: "Change to $200", draft: { amount: "200" } }] }} decision="pending" onApprove={noop} onReject={noop} onRevise={noop} onRoute={noop} />],
  ["approval step (destructive)", <ApprovalStep key="g2" request={{ id: "d", revision: 1, title: "Delete 14 files", actionLabel: "Delete 14 files", risk: "high", confirm: "I understand", safer: { label: "Move to trash", onSelect: noop } }} decision="pending" onApprove={noop} onReject={noop} />],
  ["approval step (batch and scope)", <ApprovalStep key="g3" request={{ id: "b", revision: 1, title: "Close tickets", actionLabel: ({ selected }) => `Close ${selected}`, risk: "low", items: [{ id: "1", label: "#4101" }, { id: "2", label: "#4113", selected: false, flag: "VIP" }], scopes: [{ id: "once", label: "Once" }, { id: "week", label: "7 days" }] }} decision="pending" onApprove={noop} onReject={noop} />],
  ["approval step (receipt)", <ApprovalStep key="g4" request={{ id: "r", revision: 2, title: "Refund $200", actionLabel: "Refund $200", risk: "medium", previous: { revision: 1, summary: "$300", status: "replaced" } }} decision="approved" decidedBy={{ name: "Alex", at: "10:47" }} execution={{ status: "done", message: "Sent", facts: ["RF-1"], undo: "Can't be undone." }} onApprove={noop} onReject={noop} />],
  ["approval step (rejected with feedback)", <ApprovalStep key="g5" request={{ id: "r", revision: 1, title: "Refund $300", actionLabel: "Refund $300", risk: "medium" }} decision="rejected" onApprove={noop} onReject={noop} onFeedback={noop} />],
  ["confidence badge", <ConfidenceBadge key="h" value={0.64} reason="Sources disagree." />],
  ["feedback thumbs", <FeedbackThumbs key="i" />],
  ["why this answer", <WhyThisAnswer key="j" reasoning={["Searched studies"]} sources={[{ title: "Study", url: "https://example.com", snippet: "61%." }]} />],
  ["plan preview", <PlanPreview key="k" steps={[{ id: "1", text: "Find venues" }, { id: "2", text: "Check dates" }]} onChange={noop} onConfirm={noop} />],
];

describe("accessibility (axe, structure and ARIA)", () => {
  it.each(cases)("%s has no violations", async (_name, ui) => {
    expect(await violations(ui)).toEqual([]);
  });
});

describe("accessibility (axe) for the remaining patterns", () => {
  const noop = () => {};
  it.each<[string, ReactElement]>([
    ["streaming response with an activity line", <StreamingResponse key="s" text="A two-day offsite fits under $3,000." status="streaming" onStop={noop} activity={{ label: "Searching venues", state: "running", elapsedSeconds: 4, details: "log" }} />],
    ["tool timeline", <ToolTimeline key="t" steps={[{ id: "1", name: "search", args: "Lisbon", status: "failed", summary: "Timed out" }, { id: "2", name: "search", args: "backup", status: "ok", summary: "9 found" }]} />],
    ["prompt composer", <PromptComposer key="p" onSubmit={noop} suggestions={["Plan an offsite"]} />],
    ["chat thread", <ChatThread key="c" className="h-96" messages={[{ id: "1", role: "user", text: "Hi", time: "9:41" }, { id: "2", role: "agent", text: "Hello! How can I help?", time: "9:41" }]} onFeedback={noop} />],
  ])("%s has no violations", async (_name, ui) => {
    expect(await violations(ui)).toEqual([]);
  });
});
