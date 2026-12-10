# PRISM development conventions

## Technical conventions

- Use Next.js App Router with TypeScript and the `src` directory.
- Keep server components server-side; isolate browser APIs, Three.js, audio, pointer interaction, and Leva behind client boundaries.
- Keep the 3D scene and radio engine independent. Shared state should be introduced only when a real integration requires it.
- Use Tailwind CSS utility classes for component styling and keep global resets, theme variables and browser defaults in `src/app/globals.css`. Do not add a generic component library.
- Use `npm` and commit `package-lock.json`.
- Run `npm run lint`, `npm run typecheck`, and `npm run build` after meaningful implementation phases.

## Creative principles

- PRISM should feel like a digital sculpture and a physical listening instrument.
- Preserve generous negative space, restrained typography, near-black backgrounds, and calm motion.
- Favor material, light, reflection, and interaction quality over decorative UI.
- Avoid dashboards, excessive cards, glassmorphism, saturated gradients, and unnecessary controls.
- Treat animation as tactile and atmospheric. Respect `prefers-reduced-motion`.

## Audio and station safety

- Do not invent stream URLs or proxy continuous audio through Next.js/Vercel.
- Verify streams, browser compatibility, broadcaster terms, and official sources before enabling a station.
- Never record, download, or rehost broadcasts.
- Do not add live radio integration until the station source is verified.

## Deployment

- Keep the project private during development.
- Never deploy or publish without explicit user approval.
- Do not commit secrets. Verify Vercel deployment protection before treating a deployment as private.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
