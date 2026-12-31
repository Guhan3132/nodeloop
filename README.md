# Nodeloop

**Agents that ask before they act.** Nodeloop is an open-source React approval card for AI agent actions that move money, send messages or change access: the exact action, the evidence, a way to narrow it, and a receipt of what really ran. shadcn-ready, MIT.

[![Live demo](https://img.shields.io/badge/live_demo-nodeloop.vercel.app-black)](https://nodeloop.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-black)](https://nodeloop.vercel.app/get-started)

[![Nodeloop: agents that ask before they act](https://nodeloop.vercel.app/social-preview)](https://nodeloop.vercel.app)

**[Live demo](https://nodeloop.vercel.app)** · **[Approval](https://nodeloop.vercel.app/components/approval-step)** · **[Get started](https://nodeloop.vercel.app/get-started)** · **[Guide: UX patterns for AI agents](https://nodeloop.vercel.app/guides/agent-ui-patterns)**

It is meant to show how a good agent interface behaves, not only how it looks. Each pattern ships with its scenarios (for example "destructive action"), the reasoning behind it, do and don't lists, props, accessibility notes and the source. Every demo runs as a **live, scripted simulation**, so you can try it with no API key.

_Formerly Looply, and before that Agentic UI._

## The patterns

| Pattern | Category | What it shows |
| --- | --- | --- |
| [Approval](https://nodeloop.vercel.app/components/approval-step) | Control | A decision card for consequential agent actions: evidence, steering, and a receipt that keeps consent apart from the outcome |

**Upcoming.** Twelve more patterns are built and in review: streaming, chat, error recovery, confidence, citations, tool timeline, plan, multi-agent status, prompt composer, memory, hand-off and tool permissions. The site shows each one as upcoming; their code and install open when they are released. Until then only Approval is in the registry.

The **Playground** (`/playground`) puts the built patterns together in one full-screen chat: pick a starter and watch a plan, tool calls, an approval, confidence and sources arrive in the thread. It has dark mode, reset and a desktop/mobile switch.

## Features

- **Simulated agents.** A small engine (`src/lib/simulator`) plays scripted event streams on a timer: tokens, tool calls, plans, approvals, confidence, sources. The event shape is close to a real stream, so a live model could replace it without changing the components.
- **Light and dark.** Components use shadcn-style tokens (`background`, `card`, `muted`, `primary`, ...), so they follow any theme. Each preview has its own light/dark switch.
- **Desktop and mobile.** Previews switch to a 375px phone frame. Components adapt to their own width with container queries, so they behave the same in a phone-sized panel as on a phone: 44px touch targets and 16px text (no iOS zoom).
- **Accessible.** Keyboard control for every menu, live regions that announce messages (not every streamed character), visible focus, tooltips for icon buttons, and reduced-motion support.
- **Copy it your way.** The component page has a shadcn CLI command and a Copy button for the exact file the CLI installs.

## Quick start

```bash
git clone https://github.com/Guhan3132/nodeloop.git
cd nodeloop
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build the registry JSON, then the production site |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint the project |
| `npm run registry:build` | Write `public/r/*.json` for the shadcn CLI (released patterns and themes only) |
| `npm run registry:release` | Freeze `public/r/v<version>/` so a release can be pinned |
| `npm run test:smoke` | Start the production build and check pages, headers and the registry |
| `npm run new-pattern` | Scaffold a new pattern |
| `npm test` | Check that every pattern is wired up, and that the released ones are installable |

## Use a pattern in your project

Each component is a single file that depends only on React, [`lucide-react`](https://lucide.dev), [`motion`](https://motion.dev) (for some) and a `cn` helper.

**Requirements:** Tailwind CSS v4, TypeScript, and the shadcn theme tokens (`background`, `foreground`, `card`, `muted`, `muted-foreground`, `accent`, `border`, `input`, `ring`, `primary`, `primary-foreground`) with a `.dark` class for dark mode. Put `cn` in `@/lib/utils`.

**New here? See [Get started](https://nodeloop.vercel.app/get-started).**

**With the shadcn CLI** (served from the live site):

```bash
npx shadcn@latest add "https://nodeloop.vercel.app/r/approval-step.json"
```

**Shorter command.** Add Nodeloop once to `components.json`:

```json
"registries": {
  "@nodeloop": "https://nodeloop.vercel.app/r/{name}.json"
}
```

Then install by name:

```bash
npx shadcn@latest add @nodeloop/approval-step
```

**Pin a release.** Every release is frozen, so a pinned URL never changes. Use `/r/v<version>/<name>.json`, for example:

```bash
npx shadcn@latest add "https://nodeloop.vercel.app/r/v0.9.0/approval-step.json"
```

**Or by hand:** open the [Approval page](https://nodeloop.vercel.app/components/approval-step), use **Copy** on the preview, and paste it into `components/ui/`.

## Connect a real model

The site's demos are scripted. [examples/ai-sdk](./examples/ai-sdk) wires Approval step to a real model with the Vercel AI SDK: a tool that waits for approval, next to the upcoming Streaming response and Tool-call timeline. It is type-checked in CI.

## Brand colour and theming

Every component reads shadcn-style colour tokens, so one brand colour restyles all of them in light and dark. Try it with the **Brand** button on the site, then:

```bash
# a preset (10 samples: blue, graphite, violet, indigo, teal, green, amber, orange, pink, navy)
npx shadcn@latest add "https://nodeloop.vercel.app/r/theme-violet.json"

# or your own hex, with a wrapper
npx shadcn@latest add "https://nodeloop.vercel.app/r/theme-brand.json"
```

```tsx
<NodeloopTheme brand="#7c3aed">{children}</NodeloopTheme>
```

Contrast is checked for you, and status colours (success, warning, danger) never follow the brand. See [Tokens and theming](https://nodeloop.vercel.app/tokens) and [Customising components](https://nodeloop.vercel.app/customize) for radius, fonts, spacing, icons and motion.

## Project structure

```
src/
  app/                    Pages: gallery, /components/[slug] (the Patterns pages), /playground
  components/             Site UI: header, gallery, preview frame, copy menu, playground
  lib/
    simulator/            The scripted-agent engine and event types
    prompts.ts            Builds the "Copy prompt" text for each tool
  registry/
    index.ts              Pattern metadata, and which patterns are available, upcoming or planned
    usage.ts              Usage snippets and tags
    <pattern>/
      <pattern>.tsx       The component you copy
      demo.tsx            Its scenarios and playground wiring
scripts/
  build-registry.mjs      Turns each component into public/r/<slug>.json
public/r/                 Generated registry files for the shadcn CLI
```

## Add a pattern

Run `npm run new-pattern -- <slug> "<Title>"` to scaffold one, and see [docs/adding-a-pattern.md](./docs/adding-a-pattern.md) for the full guide and checklist. By hand:

1. Create `src/registry/<slug>/<slug>.tsx` (the component) and `demo.tsx` (scenarios, using `DemoFrame` and the simulator).
2. Add its entry to `src/registry/index.ts`, a usage snippet and tags to `src/registry/usage.ts`, the demo to `src/registry/demos.tsx`, and a miniature to `src/components/Previews.tsx`.
3. When it is released, add its slug to `available` in `src/registry/index.ts` and run `npm run registry:build` so the CLI file is generated.

## Tech stack

[Next.js](https://nextjs.org) 16 (App Router) · React 19 · TypeScript · [Tailwind CSS](https://tailwindcss.com) v4 · [Motion](https://motion.dev) · [lucide-react](https://lucide.dev)

## License

[MIT](./LICENSE)
