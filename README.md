<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/logo-dark.svg">
  <img src="./docs/logo-light.svg" alt="" width="48" height="48">
</picture>

# Nodeloop

**Agents that ask before they act.** An open-source approval card for React.

[Live demo](https://nodeloop.vercel.app/components/approval-step) · [Get started](https://nodeloop.vercel.app/get-started) · [Changelog](./CHANGELOG.md)

[![An agent asks to refund $300 and policy blocks it. The reviewer changes it to $200, approves it, and gets a receipt of what really ran.](./docs/nodeloop-intro.gif)](https://nodeloop.vercel.app)

## What it is

AI agents can move money, send messages and change access. Nodeloop gives them a card that stops and asks a person first, then shows what really happened.

You copy the component into your project and own the code. The demos are scripted, so you can try every state without an API key.

## Install

In a [shadcn](https://ui.shadcn.com) project with Tailwind CSS v4 and TypeScript:

```bash
npx shadcn@latest add "https://nodeloop.vercel.app/r/approval-step.json"
```

[Get started](https://nodeloop.vercel.app/get-started) covers setup, short install names, pinning a version and installing by hand.

## What you get

- **The exact action.** What will happen, to whom and for how much. The button says it too: "Refund $200", not "OK".
- **The evidence.** The policy or record behind the request, and when it was checked.
- **A way to narrow it.** Change $300 to $200 without rejecting and starting over.
- **A receipt.** Your decision and the real outcome, shown side by side.

It works with a keyboard and screen reader, on phones, in light and dark, and with [your brand colour](https://nodeloop.vercel.app/tokens).

## Status

**Approval** is available now. Twelve more patterns, including streaming, citations, plans and tool timelines, are built and in review. You can read the [design guidance for each one](https://nodeloop.vercel.app/components/streaming-response) now.

## Built with

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lucide icons · shadcn registry

## Run it locally

You need Node 20 or newer.

```bash
git clone https://github.com/Guhan3132/nodeloop.git
cd nodeloop
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

## Learn more

- [Guide: UX patterns for AI agents](https://nodeloop.vercel.app/guides/agent-ui-patterns)
- [Example with a real model](./examples/ai-sdk), using the Vercel AI SDK
- [Contributing](./CONTRIBUTING.md): scripts, project structure and adding a pattern
- [Security](./SECURITY.md)

[MIT licensed](./LICENSE), except the city photo in `public/landing`, which is licensed separately.
