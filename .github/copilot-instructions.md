# Copilot / AI agent quick instructions

This project is a Next.js app (app router) using TypeScript, Tailwind CSS and Zustand for client state.

Key facts agents should know (quick):

- Entry points: `app/layout.tsx`, `app/page.tsx` (top-level layout and workspace page).
- UI: reusable primitives live in `components/ui/*` (Button, Slider, Card, etc.). Use those instead of raw HTML classes.
- Feature components are in `components/*.tsx` (e.g. `scenario-panel.tsx`, `map-view.tsx`, `analytics-panel.tsx`).
- Global state: `lib/store.ts` exports `useRiskStore` and `useSimulationStore` (both mirror the same shape). Use these hooks for cross-component state.

Architecture notes (why things are organized this way):

- Single-page workspace layout: `app/page.tsx` composes three main regions: left Scenario panel, center MapView + AI insights, and right Analytics panel. Keep changes to region layout localized to `app/page.tsx`.
- State is centralized in `lib/store.ts` (zustand). Components read/write via hooks (no prop drilling). When adding a new UI control, prefer adding state in the store and using `updateVariable` or a new action.

Patterns to follow (concrete examples):

- Add new scenario variable: update `lib/store.ts` variables default and add a matching entry to the `VARIABLES` array in `components/scenario-panel.tsx` so the Slider, units and UI icon are consistent.
- Disable interactions during simulation: many components check `isRunning` from the store (e.g. `draggable={!isRunning}` in `scenario-panel.tsx`). Honor this flag when adding controls.
- Drag & drop uses HTML5 drag API in `components/scenario-panel.tsx` — follow the existing handlers (`handleDragStart`, `handleDragOver`, `handleDrop`) for similar behavior.

Dev / build commands (what to run locally):

- Install deps: `pnpm install` (pnpm lock present) or `npm install`.
- Dev server: `pnpm dev` (alias: `npm run dev`).
- Build: `pnpm build` → `next build`.
- Lint: `pnpm lint` → runs `eslint .`.

Conventions & gotchas:

- Files use `"use client"` in components that access hooks/browser APIs. If you add stateful UI, mark the file `use client` at top.
- There are two store exports (`useRiskStore` & `useSimulationStore`) with identical shapes. Keep them both in sync when changing store shape (search both before refactors).
- Styling is Tailwind; many components accept className and re-export UI primitives from `components/ui` — prefer those for consistent variants.
- Icons: `lucide-react` is used across components. Import icons from that package.

Integration points & external services:

- Vercel analytics included in `app/layout.tsx` (`@vercel/analytics/next`). No other runtime external APIs present in repo.

Where to change behavior for common tasks:

- Add a UI control: `components/ui/*` or create a new component in `components/` and import into `app/page.tsx`.
- Add/modify global data: `lib/store.ts` (zustand). Update default values and actions there.
- Update styling/theme: `app/globals.css` and `styles/globals.css`.

If you can't find tests: this repo has no test harness—keep changes small and run the dev server to verify UI changes.

If you're unsure, useful files to open quickly:

- `lib/store.ts` — canonical state and actions
- `components/scenario-panel.tsx` — variable controls, drag/drop, Slider usage
- `components/ui/*` — component patterns and prop conventions
- `app/page.tsx` and `app/layout.tsx` — overall layout composition

If anything above is missing or you'd like a different focus (e.g., test setup, CI, or more detailed coding conventions), tell me what to add and I'll update this file.
