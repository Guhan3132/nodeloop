/** Short usage examples shown on component pages and included in the AI prompt. */
export const usage: Record<string, string> = {
  "streaming-response": `"use client"

import { StreamingResponse } from "@/components/ui/streaming-response"

export default function Demo() {
  return (
    <StreamingResponse
      text="A two-day offsite for 8 people fits under $3,000."
      status="streaming"
      onStop={() => console.log("stop")}
      onRegenerate={() => console.log("regenerate")}
    />
  )
}`,
  "confidence-badge": `import { ConfidenceBadge } from "@/components/ui/confidence-badge"

export default function Demo() {
  return (
    <ConfidenceBadge
      value={0.64}
      reason="Two sources say 5 to 7 days, one says up to 10."
    />
  )
}`,
  "approval-step": `"use client"

import { useState } from "react"
import { ApprovalStep, type ApprovalDecision, type ApprovalRequest } from "@/components/ui/approval-step"

const refund: ApprovalRequest = {
  id: "REQ-7781",
  revision: 1,
  title: "Refund $300.00 to Dana Ortiz",
  actionLabel: "Refund $300",
  reason: "Dana reported the lamp arrived broken.",
  risk: "medium",
  fields: [
    { name: "amount", label: "Amount", value: "$300.00 USD", editable: { draft: "300.00" } },
    { name: "to", label: "Refund to", value: "Visa •••• 4417" },
  ],
  evidence: [{ tone: "block", title: "Over your limit", text: "Policy v4, section 2.1: up to $200.", checkedAt: "10:42" }],
  impact: ["Money leaves the store account and can't be pulled back."],
  blocked: "it is above the $200 policy limit.",
  alternatives: [{ label: "Change to $200", draft: { amount: "200.00" } }],
}

export default function Demo() {
  const [request, setRequest] = useState(refund)
  const [decision, setDecision] = useState<ApprovalDecision>("pending")
  return (
    <ApprovalStep
      request={request}
      decision={decision}
      // An edit comes back as a new revision for review. Nothing runs until it is approved.
      onRevise={({ values }) =>
        setRequest({
          ...request,
          revision: request.revision + 1,
          title: \`Refund $\${values.amount} to Dana Ortiz\`,
          actionLabel: \`Refund $\${values.amount}\`,
          fields: [{ name: "amount", label: "Amount", before: "$300.00", value: \`$\${values.amount}\` }],
          blocked: undefined,
          alternatives: undefined,
          evidence: [{ tone: "ok", title: "Within policy", text: "Limit $200." }],
        })
      }
      // Send requestId and revision to your server, and run only that exact revision.
      onApprove={() => setDecision("approved")}
      onReject={() => setDecision("rejected")}
      execution={decision === "approved" ? { status: "queued" } : undefined}
    />
  )
}`,
  "tool-timeline": `import { ToolTimeline } from "@/components/ui/tool-timeline"

export default function Demo() {
  return (
    <ToolTimeline
      steps={[
        { id: "1", name: "search_venues", args: "Lisbon", status: "failed", summary: "API timed out" },
        { id: "2", name: "search_venues", args: "backup", status: "ok", summary: "Found 9 venues" },
        { id: "3", name: "estimate_cost", args: "", status: "running" },
      ]}
    />
  )
}`,
  "plan-preview": `"use client"

import { useState } from "react"
import { PlanPreview, type PlanItem } from "@/components/ui/plan-preview"

export default function Demo() {
  const [steps, setSteps] = useState<PlanItem[]>([
    { id: "1", text: "Find venues under $3k" },
    { id: "2", text: "Check availability" },
  ])
  return <PlanPreview steps={steps} onChange={setSteps} onConfirm={() => console.log(steps)} />
}`,
  "prompt-composer": `"use client"

import { useState } from "react"
import { PromptComposer } from "@/components/ui/prompt-composer"

export default function Demo() {
  const [status, setStatus] = useState<"idle" | "generating">("idle")
  return (
    <PromptComposer
      status={status}
      suggestions={["Plan a team offsite", "Summarise this document"]}
      onSubmit={({ text, files, mode, modelName, effort }) => {
        console.log(text, files, mode, modelName, effort)
        setStatus("generating")
      }}
      onStop={() => setStatus("idle")}
    />
  )
}`,
  "chat-thread": `"use client"

import { ChatThread } from "@/components/ui/chat-thread"

export default function Demo() {
  return (
    <ChatThread
      className="h-[28rem]"
      messages={[
        { id: "0", role: "system", variant: "date", text: "Today" },
        { id: "1", role: "agent", text: "What are you working on?", time: "9:41 AM" },
        { id: "2", role: "user", text: "Help me plan a team offsite.", time: "9:42 AM" },
        {
          id: "3",
          role: "agent",
          text: "Sure! Here is a guide to start with.",
          links: [{ label: "How to plan an offsite", kind: "article", href: "https://example.com" }],
        },
      ]}
    />
  )
}`,
  "error-recovery": `"use client"

import { useState } from "react"
import { ErrorRecovery } from "@/components/ui/error-recovery"

export default function Demo() {
  const [attempt, setAttempt] = useState(1)
  return (
    <ErrorRecovery
      kind="rate-limit"
      title="Too many requests right now"
      message="This usually clears within a few seconds."
      kept={["Your question", "Everything found so far"]}
      retryAfter={6}
      attempt={attempt}
      onRetry={() => setAttempt(attempt + 1)}
      alternative={{ label: "Keep what I have", onClick: () => console.log("kept") }}
    />
  )
}`,
  citations: `import { Citations } from "@/components/ui/citations"

export default function Demo() {
  return (
    <Citations
      text="A two-day offsite for 8 people costs $2,400 to $3,100 [1]. Prices rise in peak season [?]."
      sources={[
        {
          id: 1,
          title: "Offsite budgets, explained",
          url: "https://example.com/offsite-budgets",
          quote: "A two-day offsite for 8 people averages $2,400 to $3,100.",
        },
      ]}
    />
  )
}`,
  "agent-memory": `"use client"

import { useState } from "react"
import { AgentMemory, type MemoryItem } from "@/components/ui/agent-memory"

export default function Demo() {
  const [items, setItems] = useState<MemoryItem[]>([
    { id: "1", text: "You prefer window seats", source: "From your chat on 12 Nov" },
  ])
  return (
    <AgentMemory
      items={items}
      onEdit={(id, text) => setItems(items.map((m) => (m.id === id ? { ...m, text } : m)))}
      onForget={(id) => setItems(items.filter((m) => m.id !== id))}
      onRestore={(item) => setItems([...items, item])}
    />
  )
}`,
  "human-handoff": `"use client"

import { useState } from "react"
import { HumanHandoff, type HandoffState } from "@/components/ui/human-handoff"

export default function Demo() {
  const [state, setState] = useState<HandoffState>("offer")
  return (
    <HumanHandoff
      state={state}
      summary={["Your refund question for order #4821", "What I already tried"]}
      position={2}
      etaMinutes={3}
      onRequest={() => setState("waiting")}
      onCancel={() => setState("offer")}
      onDecline={() => console.log("keep chatting")}
      onFallback={() => console.log("email instead")}
    />
  )
}`,
  "tool-permissions": `"use client"

import { useState } from "react"
import { ToolPermissions, type PermissionTool } from "@/components/ui/tool-permissions"

export default function Demo() {
  const [tools, setTools] = useState<PermissionTool[]>([
    { id: "search", name: "search_web", description: "Looks things up online.", risk: "read", mode: "allow" },
    { id: "email", name: "send_email", description: "Sends email from your account.", risk: "write", mode: "ask" },
    { id: "delete", name: "delete_files", description: "Permanently removes files.", risk: "destructive", mode: "block" },
  ])
  return (
    <ToolPermissions
      tools={tools}
      onChange={(id, mode) => setTools(tools.map((t) => (t.id === id ? { ...t, mode } : t)))}
    />
  )
}`,
  "multi-agent-status": `import { MultiAgentStatus } from "@/components/ui/multi-agent-status"

export default function Demo() {
  return (
    <MultiAgentStatus
      agents={[
        { id: "r", name: "Researcher", task: "Comparing venues", state: "working", progress: 0.4 },
        { id: "w", name: "Writer", task: "Drafting the invitation", state: "waiting", waitingOn: "Researcher" },
        { id: "b", name: "Budget", task: "Two venues are over budget", state: "blocked", waitingOn: "your decision" },
      ]}
      onOpen={(id) => console.log("review", id)}
    />
  )
}`,
};

export const tags: Record<string, string[]> = {
  "streaming-response": ["Streaming", "Chat", "Loading state", "Error handling"],
  "confidence-badge": ["Trust", "Badge", "Uncertainty", "Accessibility"],
  "approval-step": ["Human in the loop", "Safety", "Confirmation", "Risk"],
  "tool-timeline": ["Agents", "Tool calls", "Timeline", "Observability"],
  "plan-preview": ["Agents", "Planning", "Editable", "Reorder"],
  "prompt-composer": ["Input", "Chat", "Mobile", "Attachments"],
  "chat-thread": ["Chat", "Conversation", "Agents", "Streaming"],
  "error-recovery": ["Error handling", "Retry", "Resilience", "Accessibility"],
  citations: ["Trust", "Sources", "Verification", "Disclosure"],
  "agent-memory": ["Memory", "Privacy", "Personalisation", "Undo"],
  "human-handoff": ["Support", "Escalation", "Queue", "Context"],
  "tool-permissions": ["Permissions", "Safety", "Agents", "Settings"],
  "multi-agent-status": ["Agents", "Status", "Progress", "Dashboard"],
};
