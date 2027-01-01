# Changelog

Nodeloop follows [semantic versioning](https://semver.org). 1.0.0 is the first release; every change after it is recorded here.

## 1.1.0 (2027-01-01)

Clearer buttons on the Approval card.

- **The main action is always last.** Reject sits right before it, and every other choice moves to the left
- **Risky actions are solid red.** This applies when `risk` is `high` or `confirm` is set. Before, the action and Reject could both be red outlines
- **Safer option first.** With `safer`, the safer choice is the main button, and the irreversible one is a plain button on the left
- **New `buttons` prop.** Choose how the action and Reject look: `primary`, `danger`, `danger-outline` or `outline`

No existing prop changed. Reinstall the card to get the new buttons.

## 1.0.0 (2027-01-01)

The first stable release. It ships one pattern, **Approval** (`approval-step`, exported as `ApprovalStep`): a decision card for agent actions that move money, send messages or change access.

- **Request and decision.** Pass a `request` object and a `decision`. Each request has an id and a revision. An approval is valid for that revision only, and an edit or a changed price or recipient makes a new revision that the reviewer reviews again
- **Evidence.** The source and when it was checked, the impact, what stays the same, who is waiting and what happens with no answer. A policy block is shown, and approval cannot override it
- **Steering.** An Edit path and bounded alternatives such as "Change to $200". Rejection feedback is optional
- **Outcome kept apart from consent.** `execution` shows queued, running, done, partial, failed or unknown. A resolved card becomes a receipt with the decision and the real outcome side by side, and `decidedBy.kind: "policy"` marks actions no person approved
- **More cases.** Defer, routing to another reviewer, a reviewer who may not decide, batches with items left out, one-time or timed permission scopes, and expired, withdrawn or failed submissions
- **Accessible.** Focus moves into the card only with `autoFocus`, clicks in the first 600 ms are ignored, the approve button names the action, and each card has its own heading
- **Theming.** `NodeloopTheme` and the colour presets restyle it from one brand colour. Text actions follow the `--primary` your project already has and stay readable; info badges stay blue

Install it with the shadcn CLI, pinned to this release:

```bash
npx shadcn@latest add "https://nodeloop.vercel.app/r/v1.0.0/approval-step.json"
```

Twelve more patterns are built and listed as upcoming on the site: streaming, chat, error recovery, confidence, citations, tool timeline, plan, multi-agent status, prompt composer, memory, hand-off and tool permissions. Each one gets its own release.
