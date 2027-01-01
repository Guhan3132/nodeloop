import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

// motion reads the reduced-motion setting once, so the test switches it through a mock.
const motionPrefs = vi.hoisted(() => ({ reduce: false }));
vi.mock("motion/react", async (load) => ({ ...(await load<typeof import("motion/react")>()), useReducedMotion: () => motionPrefs.reduce }));
import { ApprovalStep, type ApprovalRequest } from "@/registry/approval-step/approval-step";

/** Clicks in the first 600 ms after a card or revision appears are ignored by design. */
const pastArming = () => act(() => new Promise((r) => setTimeout(r, 650)));
/** The live region updates a moment after the change, so screen readers notice it. */
const afterAnnounce = () => act(() => new Promise((r) => setTimeout(r, 90)));

const refund = (over: Partial<ApprovalRequest> = {}): ApprovalRequest => ({
  id: "REQ-1",
  revision: 1,
  title: "Refund $200.00 to Dana Ortiz",
  actionLabel: "Refund $200",
  risk: "medium",
  fields: [{ name: "amount", label: "Amount", value: "$200.00", editable: { draft: "200.00" } }],
  ...over,
});

const noop = () => {};
const live = () => screen.getByRole("status");
const approveBtn = () => screen.getByRole("button", { name: "Refund $200" });

describe("ApprovalStep decision controls", () => {
  it("puts Edit and routing first, then Reject right before the action", () => {
    render(<ApprovalStep request={refund()} decision="pending" onApprove={noop} onReject={noop} onRevise={noop} onRoute={noop} routeLabel="Send to a manager" />);
    const names = screen.getAllByRole("button").map((b) => b.textContent?.trim());
    expect(names).toEqual(["Edit", "Send to a manager", "Reject", "Refund $200"]);
    // cn() doesn't merge classes, so a second text colour would override the red.
    const reject = screen.getByRole("button", { name: "Reject" });
    expect(reject).toHaveClass("text-danger");
    expect(reject).not.toHaveClass("text-foreground");
  });

  it("always puts the main action last, and makes a risky one solid red", () => {
    const names = () => screen.getAllByRole("button").map((b) => b.textContent?.trim());
    const trash = { label: "Move to trash", onSelect: noop };
    const risky = refund({ actionLabel: "Delete records", risk: "high", confirm: "I checked the list" });
    const { rerender } = render(<ApprovalStep request={risky} decision="pending" onApprove={noop} onReject={noop} />);
    expect(names()).toEqual(["Reject", "Delete records"]);
    expect(screen.getByRole("button", { name: "Delete records" })).toHaveClass("bg-danger", "text-background");

    rerender(<ApprovalStep request={{ ...risky, safer: trash }} decision="pending" onApprove={noop} onReject={noop} />);
    expect(names()).toEqual(["Delete records", "Reject", "Move to trash"]);
    expect(screen.getByRole("button", { name: "Move to trash" })).toHaveClass("bg-primary");
    expect(screen.getByRole("button", { name: "Delete records" })).not.toHaveClass("bg-danger");

    rerender(<ApprovalStep request={refund({ alternatives: [{ label: "Change to $150", onSelect: noop }] })} decision="pending" onApprove={noop} onReject={noop} />);
    expect(names()).toEqual(["Change to $150", "Reject", "Refund $200"]);
    expect(approveBtn()).toHaveClass("bg-primary");
  });

  it("lets a project restyle the action and Reject without moving them", () => {
    render(<ApprovalStep request={refund()} decision="pending" onApprove={noop} onReject={noop} buttons={{ approve: "danger", reject: "outline" }} />);
    expect(approveBtn()).toHaveClass("bg-danger");
    expect(screen.getByRole("button", { name: "Reject" })).toHaveClass("text-foreground");
    expect(screen.getByRole("button", { name: "Reject" })).not.toHaveClass("text-danger");
    expect(screen.getAllByRole("button").at(-1)).toBe(approveBtn());
  });

  it("ignores clicks before arming and submits once per revision", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(<ApprovalStep request={refund()} decision="pending" onApprove={onApprove} onReject={noop} />);
    await user.click(approveBtn());
    expect(onApprove).not.toHaveBeenCalled();
    await pastArming();
    await user.dblClick(approveBtn());
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onApprove).toHaveBeenCalledWith({ requestId: "REQ-1", revision: 1, selected: undefined, scope: undefined });
  });

  it("allows one new submit when the same revision goes back to pending after a failed send", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { rerender } = render(<ApprovalStep request={refund()} decision="pending" onApprove={onApprove} onReject={noop} />);
    await pastArming();
    await user.click(approveBtn());
    rerender(<ApprovalStep request={refund()} decision="failed" onApprove={onApprove} onReject={noop} />);
    rerender(<ApprovalStep request={refund()} decision="pending" onApprove={onApprove} onReject={noop} />);
    await user.click(approveBtn());
    expect(onApprove).toHaveBeenCalledTimes(2);
  });

  it("leaves a blocked action out and explains it on the way forward", async () => {
    const onApprove = vi.fn();
    render(
      <ApprovalStep
        request={refund({ actionLabel: "Refund $300", blocked: "it is above the $200 policy limit.", alternatives: [{ label: "Change to $200", draft: { amount: "200" } }] })}
        decision="pending"
        onApprove={onApprove}
        onReject={noop}
        onRevise={noop}
      />,
    );
    await pastArming();
    expect(screen.queryByRole("button", { name: "Refund $300" })).not.toBeInTheDocument();
    expect(screen.getByText(/Refund \$300 can't be approved here: it is above the \$200 policy limit\./)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change to $200" })).toHaveAccessibleDescription(/above the \$200 policy limit/);
    const names = screen.getAllByRole("button").map((b) => b.textContent?.trim());
    expect(names.slice(-2)).toEqual(["Reject", "Change to $200"]);
  });
});

describe("ApprovalStep unknown consequences", () => {
  const uncertain = { title: "Impact not confirmed", text: "Sources disagree on whether the plan ends.", sources: ["Billing", "Orders"], checkedAt: "10:45" };

  it("makes asking the default and needs a tick to approve anyway", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onClarify = vi.fn();
    render(
      <ApprovalStep request={refund({ uncertain: { ...uncertain, acknowledge: "I accept the plan may end" } })} decision="pending" onApprove={onApprove} onReject={noop} onClarify={onClarify} />,
    );
    await pastArming();
    expect(screen.getByText("Sources disagree on whether the plan ends.")).toBeInTheDocument();
    expect(approveBtn()).toHaveAttribute("aria-disabled", "true");
    await user.click(approveBtn());
    expect(onApprove).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Ask the agent to check" }));
    const box = screen.getByRole("textbox", { name: "Your question for the agent" });
    expect(box).toHaveFocus();
    await user.type(box, "Does this end the yearly plan?");
    await user.click(screen.getByRole("button", { name: "Send question" }));
    expect(onClarify).toHaveBeenCalledWith("Does this end the yearly plan?");

    await user.click(screen.getByRole("checkbox", { name: "I accept the plan may end" }));
    expect(approveBtn()).not.toHaveAttribute("aria-disabled");
    await user.click(approveBtn());
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  it("blocks approving entirely when the host sets acknowledge to false", async () => {
    render(<ApprovalStep request={refund({ uncertain: { ...uncertain, acknowledge: false } })} decision="pending" onApprove={noop} onReject={noop} onClarify={noop} />);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(approveBtn()).toHaveAttribute("aria-disabled", "true");
    expect(approveBtn()).toHaveAccessibleDescription(/hasn't confirmed the impact/);
  });

  it("runs nothing while the agent checks", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(<ApprovalStep request={refund({ uncertain })} decision="clarifying" statusNote="Does this end the plan?" onApprove={onApprove} onReject={noop} />);
    await pastArming();
    expect(screen.getByText("Does this end the plan?")).toBeInTheDocument();
    await user.click(approveBtn());
    expect(onApprove).not.toHaveBeenCalled();
    await afterAnnounce();
    expect(live()).toHaveTextContent("Question sent. Nothing runs while the agent checks.");
  });
});

describe("ApprovalStep change after consent", () => {
  const rev3 = refund({
    revision: 3,
    title: "Refund $150.00 to Dana Ortiz",
    actionLabel: "Refund $150",
    previous: { revision: 2, summary: "$200 refund", status: "invalidated", reason: "A teammate refunded $50 yesterday.", recheckedAt: "10:47:05" },
  });

  it("says the approval wasn't used, why, and when it was re-checked", async () => {
    render(<ApprovalStep request={rev3} decision="pending" onApprove={noop} onReject={noop} />);
    expect(screen.getByText("Your approval of Rev 2 wasn't used")).toBeInTheDocument();
    expect(screen.getByText("A teammate refunded $50 yesterday.")).toBeInTheDocument();
    expect(screen.getByText(/Checked 10:47:05/)).toBeInTheDocument();
    expect(screen.getByText(/approved, but invalidated before it ran/)).toBeInTheDocument();
    await afterAnnounce();
    expect(live()).toHaveTextContent("Your approval wasn't used. A teammate refunded $50 yesterday. Review revision 3.");
  });

  it("never fires the old revision's approve, and moves focus only if it was in the card", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { rerender } = render(
      <>
        <button type="button">Elsewhere</button>
        <ApprovalStep request={refund({ revision: 2 })} decision="pending" onApprove={onApprove} onReject={noop} />
      </>,
    );
    await pastArming();
    await user.click(approveBtn());
    expect(onApprove).toHaveBeenLastCalledWith(expect.objectContaining({ revision: 2 }));
    rerender(
      <>
        <button type="button">Elsewhere</button>
        <ApprovalStep request={rev3} decision="pending" onApprove={onApprove} onReject={noop} />
      </>,
    );
    expect(screen.getByRole("heading", { name: "Refund $150.00 to Dana Ortiz" })).toHaveFocus();
    expect(onApprove).toHaveBeenCalledTimes(1);

    // Focus outside the card stays where it is when another update arrives.
    screen.getByRole("button", { name: "Elsewhere" }).focus();
    rerender(
      <>
        <button type="button">Elsewhere</button>
        <ApprovalStep request={{ ...rev3, revision: 4 }} decision="pending" onApprove={onApprove} onReject={noop} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });
});

describe("ApprovalStep keyboard and announcements", () => {
  it("focuses the first field on Edit and returns to Edit on Escape", async () => {
    const user = userEvent.setup();
    render(<ApprovalStep request={refund()} decision="pending" onApprove={noop} onReject={noop} onRevise={noop} />);
    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
  });

  it("announces each decision and outcome once, through one live region", async () => {
    const { rerender } = render(<ApprovalStep request={refund()} decision="pending" onApprove={noop} onReject={noop} />);
    await afterAnnounce();
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(live()).toHaveTextContent("Approval needed: Refund $200.00 to Dana Ortiz.");
    rerender(<ApprovalStep request={refund()} decision="approved" execution={{ status: "queued" }} onApprove={noop} onReject={noop} />);
    await afterAnnounce();
    expect(live()).toHaveTextContent("Approved. Not run yet.");
    rerender(<ApprovalStep request={refund()} decision="approved" execution={{ status: "cancelled", message: "Cancelled before it was sent" }} onApprove={noop} onReject={noop} />);
    await afterAnnounce();
    expect(live()).toHaveTextContent("Cancelled. Nothing happened.");
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });

  it("skips the entrance animation when reduced motion is on", () => {
    motionPrefs.reduce = true;
    try {
      render(<ApprovalStep request={refund()} decision="pending" onApprove={noop} onReject={noop} />);
      const card = screen.getByRole("heading", { name: "Refund $200.00 to Dana Ortiz" }).closest("section")!;
      expect(card.getAttribute("style") ?? "").not.toMatch(/opacity:\s*0[;\s]/);
    } finally {
      motionPrefs.reduce = false;
    }
  });
});

describe("ApprovalStep privacy", () => {
  const sent = refund({ fields: [{ name: "card", label: "Refund to", value: "Visa •••• 4417", sensitive: true }] });

  it("marks host-masked values and can hide the reviewer's name", () => {
    render(<ApprovalStep request={sent} decision="approved" decidedBy={{ name: "Alex Kim", at: "10:47" }} showReviewer={false} execution={{ status: "queued" }} onApprove={noop} onReject={noop} />);
    expect(screen.queryByText(/Alex Kim/)).not.toBeInTheDocument();
    expect(screen.getByText(/a reviewer/)).toBeInTheDocument();
  });

  it("shows masked fields with a note, and retention only when the host passes it", () => {
    const { rerender } = render(<ApprovalStep request={sent} decision="pending" onApprove={noop} onReject={noop} />);
    const row = screen.getByText("Visa •••• 4417").closest("dd")!;
    expect(within(row).getByText("(masked)")).toBeInTheDocument();
    rerender(<ApprovalStep request={sent} decision="approved" execution={{ status: "done", message: "Sent" }} onApprove={noop} onReject={noop} />);
    expect(screen.queryByText(/Kept/)).not.toBeInTheDocument();
    rerender(
      <ApprovalStep request={sent} decision="approved" execution={{ status: "done", message: "Sent" }} retention={{ label: "Kept 90 days under Support policy", until: "30 Mar 2027" }} onApprove={noop} onReject={noop} />,
    );
    expect(screen.getByText("Kept 90 days under Support policy · until 30 Mar 2027")).toBeInTheDocument();
  });
});
