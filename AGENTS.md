# DINAMI.VS instructions

- Read `PROJECT_BRIEF.md` and `PROGRESS.md` before changing the project. Work within the phase the user authorizes and update `PROGRESS.md` with actual changes, checks, and blockers.
- Preserve existing work and original assets. The static prototype remains runnable with `npm run prototype:build` and `npm run preview`.
- Use the design reference for cinematic quality and interaction ideas. Write original code and use original or properly licensed assets. Bundle preferred Helvetica files only with an appropriate license and retain a Cyrillic-capable fallback.
- Keep shared business facts, prices, portfolio URLs, and other approved details in `src/data`. Keep all translated copy in `src/i18n/messages.ts`. Use only facts the client supplies or confirms.
- Maintain Next.js App Router, TypeScript, Tailwind CSS, Motion, Lucide React, and next-intl. Keep every public page reachable under `/uz`, `/ru`, and `/en` and preserve the configurable default.
- Preserve keyboard navigation, visible focus, responsive layouts, and reduced-motion preferences when implementing animations. Keep shared colors and typography in the global theme.
- Add the planned Supabase database, authentication, and storage when that phase is authorized. Keep the future admin area private and enforce authorization on the server.
- Before closing implementation work, run `npm run typecheck`, `npm run lint`, and `npm run build`. Record failures and any environment limitations accurately.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
