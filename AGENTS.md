<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Studio UI convention

Every studio page must look the same: no page-specific sizes or fonts.

- Frame: `Frame` from `src/components/analysis/Frame.tsx` (shared `Header` and sidebar).
- Toolbar: `Intro` (description, search, main action) with `Chip` filters. Tables end with `Pager`.
- List pages: use `Board` from `src/components/board/Board.tsx` and its cell components.
- Do not draw pages in mockup pixels or stretch text to mockup widths.
