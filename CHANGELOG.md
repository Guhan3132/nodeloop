# Changelog

Versions before 1.0.0 were development previews.

## 1.0.0 (2026-12-31)

The first official release of Nodeloop, with one pattern: **Approval step**, a decision card for actions an agent should not take alone.

- **Tied to one request.** Each request has an id and a revision, and an approval is valid for that revision only. An edit, or a changed price or recipient, makes a new revision to review
- **Evidence first.** The card shows the source and when it was checked, the impact, what stays the same, who is waiting and what happens with no answer. A policy limit can block approval
- **More than yes or no.** Edit the request, pick a bounded alternative such as "Change to $200", defer it or route it to another reviewer. Rejection feedback is optional
- **Consent apart from the outcome.** `execution` (queued, running, done, partial, failed or unknown) is separate from `decision`. A resolved card becomes a receipt with both side by side, and `decidedBy.kind: "policy"` marks actions no person approved
- **Also covered:** a reviewer who may not decide, batches with items left out, one-time or timed permission scopes, and expired, withdrawn and failed submissions
- **Safe by default.** Focus moves into the card only with `autoFocus`, clicks in the first 600 ms are ignored, and the approve button names the action

Also in this release:

- Colour themes for the shadcn CLI: 10 `theme-<name>` presets, and `theme-brand` for your own colour
- Pinned install URLs: `/r/v1.0.0/<name>.json` never changes
- Twelve more patterns are shown on the site as upcoming. They are not in the registry yet
