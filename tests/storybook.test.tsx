import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { displayName, releaseLabel } from "@/components/storybook/names";
import { Rail } from "@/components/storybook/Rail";
import { UpcomingStage } from "@/components/storybook/Upcoming";
import { LATEST_RELEASE, available, getPattern, isAvailable, patterns, planned } from "@/registry";
import { ApprovalStory, approvalStates } from "@/registry/approval-step/demo";

let path = "/components/approval-step";
vi.mock("next/navigation", () => ({ usePathname: () => path }));

const root = process.cwd();
/** The file the registry ships, read the same way the page reads it. */
const shipped = readFileSync(join(root, "src/registry/approval-step/approval-step.tsx"), "utf8").replaceAll("\r\n", "\n").replaceAll('"@/lib/cn"', '"@/lib/utils"');

describe("Storybook rail", () => {
  it("groups patterns into Available now, Upcoming and Planned from the registry", () => {
    path = "/components/approval-step";
    render(<Rail />);
    const nav = screen.getByRole("navigation", { name: "Patterns" });

    const approval = within(nav).getByRole("link", { name: new RegExp(`^Approval ${releaseLabel(LATEST_RELEASE).replace(".", "\\.")}$`) });
    expect(approval).toHaveAttribute("href", "/components/approval-step");
    expect(approval).toHaveAttribute("aria-current", "page");

    const upcoming = patterns.filter((p) => !isAvailable(p.slug));
    expect(upcoming).toHaveLength(patterns.length - available.length);
    for (const p of upcoming) {
      const link = within(nav).getByRole("link", { name: `${displayName(p)} Upcoming` });
      expect(link).toHaveAttribute("href", `/components/${p.slug}`);
      expect(link).not.toHaveAttribute("aria-current");
    }
    expect(within(nav).getAllByText("Upcoming", { selector: "span" })).toHaveLength(upcoming.length);

    for (const p of planned) {
      const label = within(nav).getByText(p.title, { exact: false, selector: "li" });
      expect(label.closest("a")).toBeNull();
      expect(within(label).getByText("Planned")).toBeInTheDocument();
    }
  });

  it("marks the upcoming page that is open", () => {
    path = "/components/tool-timeline";
    render(<Rail />);
    expect(screen.getByRole("link", { name: "Tool timeline Upcoming" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /^Approval / })).not.toHaveAttribute("aria-current");
  });

  it("reads the version tag from LATEST_RELEASE", () => {
    expect(releaseLabel("0.9.0")).toBe("v0.9");
    expect(releaseLabel("1.0.0")).toBe("v1.0");
  });
});

describe("Approval story", () => {
  it("has a tab for every state of the refund flow", () => {
    render(<ApprovalStory code={shipped} />);
    const tabs = within(screen.getByRole("tablist", { name: "States" })).getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Blocked", "Editing", "Rev 2", "Impact unknown", "Running", "Changed after OK", "Receipt", "Rejected"]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(approvalStates).toHaveLength(8);
  });

  it("shows the real card in each state, driven by its props", async () => {
    const user = userEvent.setup();
    render(<ApprovalStory code={shipped} />);
    const panel = () => screen.getByRole("tabpanel");
    const open = (name: string) => user.click(screen.getByRole("tab", { name }));

    // Blocked: the policy limit disables the refund and offers the narrower option.
    expect(within(panel()).getByRole("button", { name: "Refund $300" })).toHaveAttribute("aria-disabled", "true");
    expect(within(panel()).getByRole("button", { name: "Change to $200" })).toBeEnabled();

    await open("Editing");
    expect(within(panel()).getByText(/Editing · nothing sent/)).toBeInTheDocument();
    expect(within(panel()).getByDisplayValue("200.00")).toBeInTheDocument();
    // The editor opened with the tab, so focus stays on the tab instead of jumping into the field.
    expect(screen.getByRole("tab", { name: "Editing" })).toHaveFocus();

    await open("Rev 2");
    expect(within(panel()).getByRole("heading", { name: "Refund $200.00 to Dana Ortiz" })).toBeInTheDocument();

    await open("Impact unknown");
    expect(within(panel()).getByText("This may double up with a store credit")).toBeInTheDocument();
    expect(within(panel()).getByRole("button", { name: "Ask the agent to check" })).toBeInTheDocument();

    await open("Running");
    expect(within(panel()).getAllByText("Running").length).toBeGreaterThan(0);

    await open("Changed after OK");
    expect(within(panel()).getByText(/wasn.t used/)).toBeInTheDocument();
    expect(within(panel()).getByText(/Dana's card was replaced before the refund ran/)).toBeInTheDocument();

    await open("Receipt");
    expect(within(panel()).getByText("Refund sent at 10:47:12")).toBeInTheDocument();

    await open("Rejected");
    expect(within(panel()).getByText(/Rejected/)).toBeInTheDocument();
  });

  it("plays the scripted refund from Blocked through to the receipt", async () => {
    const user = userEvent.setup();
    render(<ApprovalStory code={shipped} />);
    const panel = within(screen.getByRole("tabpanel"));

    await user.click(panel.getByRole("button", { name: "Change to $200" }));
    // An Edit the reviewer chose moves focus into the field.
    expect(panel.getByDisplayValue("200.00")).toHaveFocus();
    await user.click(panel.getByRole("button", { name: "Review revised request" }));
    expect(await panel.findByRole("heading", { name: "Refund $200.00 to Dana Ortiz" })).toBeInTheDocument();

    // Clicks in the first 600 ms after a new revision are ignored on purpose.
    await new Promise((r) => setTimeout(r, 700));
    await user.click(panel.getByRole("button", { name: "Refund $200" }));
    expect(await panel.findByText("Refund sent at 10:47:12", undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(panel.getByText(/Refunded \$200\.00/)).toBeInTheDocument();
  }, 10000);

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<ApprovalStory code={shipped} />);
    await user.click(screen.getByRole("tab", { name: "Blocked" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Editing" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Editing" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Rejected" })).toHaveFocus();
  });

  it("copies the same source the registry ships", async () => {
    const user = userEvent.setup();
    // user-event installs its own clipboard, so the mock goes on after setup().
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<ApprovalStory code={shipped} />);

    await user.click(screen.getByRole("button", { name: "Copy approval-step.tsx" }));
    const item = JSON.parse(readFileSync(join(root, "public/r/approval-step.json"), "utf8"));
    expect(writeText).toHaveBeenCalledWith(item.files[0].content);
    expect(screen.getByRole("button", { name: "Copy approval-step.tsx" })).toHaveTextContent("Copied");
    expect(screen.getByText("Copied approval-step.tsx")).toBeInTheDocument();
  });

  it("switches only the component to dark, and narrows it for Phone", async () => {
    const user = userEvent.setup();
    render(<ApprovalStory code={shipped} />);
    const wrapper = screen.getByTestId("stage-component");
    expect(wrapper).toHaveClass("light");
    await user.click(screen.getByRole("button", { name: "Dark mode for this component" }));
    expect(wrapper).toHaveClass("dark");
    expect(screen.getByRole("button", { name: "Dark mode for this component" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /Phone/ }));
    expect(wrapper).toHaveClass("w-[375px]");
  });
});

describe("Upcoming pattern page", () => {
  const pattern = getPattern("tool-timeline")!;

  it("hides the preview from everyone and explains why in a labelled region", () => {
    render(<UpcomingStage pattern={pattern} />);
    const preview = screen.getByTestId("upcoming-preview");
    expect(preview).toHaveAttribute("inert");
    expect(preview).toHaveAttribute("aria-hidden", "true");

    const region = screen.getByRole("region", { name: "Tool timeline is upcoming" });
    expect(within(region).getByRole("heading", { level: 2, name: "Tool timeline is upcoming" })).toBeInTheDocument();
    expect(
      within(region).getByText("It's built and in review, but not released. In v1.0 only Approval ships. The live preview, code and install open when this pattern is released."),
    ).toBeInTheDocument();
    expect(within(region).getByRole("link", { name: "Open Approval" })).toHaveAttribute("href", "/components/approval-step");
    expect(within(region).getByRole("link", { name: "Follow the changelog" })).toBeInTheDocument();
    expect(within(region).getByText("Release date not set yet")).toBeInTheDocument();
  });

  it("keeps the tools visible but disabled, with the reason", () => {
    render(<UpcomingStage pattern={pattern} />);
    for (const name of ["Dark mode for this component", "Desktop", "Phone", "Copy"]) {
      const button = screen.getByRole("button", { name });
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toHaveAccessibleDescription("Available at release");
    }
  });

  it("puts no source code on the page", () => {
    const { container } = render(<UpcomingStage pattern={pattern} />);
    expect(container.textContent).not.toMatch(/export function|npx shadcn/);
  });
});
