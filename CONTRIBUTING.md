# Contributing to Nodeloop

Thanks for helping. Patterns, fixes and docs are all welcome.

## Setup

```bash
git clone https://github.com/Guhan3132/nodeloop.git
cd nodeloop
npm install
npm run dev
```

Node 20 or newer is required.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build the registry JSON, then the production site |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint the project |
| `npm test` | Component and accessibility tests, then the registry checks |
| `npm run test:smoke` | Start the production build and check pages, headers and the registry |
| `npm run test:e2e` | Browser tests with Playwright |
| `npm run new-pattern` | Scaffold a new pattern |
| `npm run registry:build` | Write `public/r/*.json` for the shadcn CLI (released patterns and themes only) |
| `npm run registry:release` | Freeze `public/r/v<version>/` so a release can be pinned |

## Project structure

```
src/
  app/                    Pages: landing, /components/[slug] (the Patterns pages), /playground
  components/             Site UI: header, landing, preview stage, playground
  lib/
    simulator/            The scripted-agent engine and event types
  registry/
    index.ts              Pattern metadata, and which patterns are available, upcoming or planned
    usage.ts              Usage snippets and tags
    <pattern>/
      <pattern>.tsx       The component people copy
      demo.tsx            Its scenarios and playground wiring
scripts/
  build-registry.mjs      Turns each released component into public/r/<slug>.json
public/r/                 Generated registry files for the shadcn CLI
examples/ai-sdk/          The patterns wired to a real model
```

The simulator plays scripted event streams on a timer: tokens, tool calls, plans, approvals. The events are close to a real stream, so a live model could replace it without changing the components.

## Before you open a pull request

```bash
npm run lint
npm run build
```

`npm test` runs the registry checks and the component and accessibility tests, and `npm run test:smoke` (after a build) checks the production site. `npm run build` also regenerates `public/r/*.json`; commit those files if they changed.

## Adding a pattern

Start with `npm run new-pattern -- <slug> "<Title>"` and follow [docs/adding-a-pattern.md](./docs/adding-a-pattern.md). A new pattern needs:

- a single-file component in `src/registry/<slug>/<slug>.tsx` that depends only on React, `lucide-react`, `motion` and `cn`
- a `demo.tsx` with at least two scenarios, one of them a failure or edge case
- metadata with a "why", do and don't lists, props and accessibility notes
- light and dark mode using the theme tokens, not hard-coded colours
- keyboard support, visible focus, 44px touch targets on touch devices and reduced-motion support

A new pattern starts as upcoming. When it is released, add its slug to `available` in `src/registry/index.ts` and run `npm run registry:build` so its install file is generated.

## Pull requests

- Keep each pull request to one change.
- Describe what changed and why. Add screenshots for visual changes (desktop and mobile).
- Do not add runtime dependencies without discussing them in an issue first.

## Reporting security issues

Do not open a public issue. See [SECURITY.md](./SECURITY.md).

By contributing you agree that your work is released under the [MIT License](./LICENSE).

## Releasing

1. Move the "Unreleased" changelog entries under a new dated version, and bump `version` in `package.json`.
2. Run `npm run registry:build`, then `npm run registry:release`. It freezes `public/r/v<version>/`, so people can pin `https://nodeloop.vercel.app/r/v<version>/<name>.json`. It refuses to overwrite an existing release.
3. Commit, push, tag `v<version>` and publish a GitHub release with the changelog notes.

### shadcn directory

[`docs/shadcn-directory-entry.json`](./docs/shadcn-directory-entry.json) is the entry for the shadcn registry directory (`@nodeloop`). Keep its `url` in step with the site address. To list or update the registry, open a pull request that adds that entry to the directory's `registries.json` in the shadcn-ui/ui repository.

CI fails if a component changes after its version was frozen, which is the reminder to bump the version.
