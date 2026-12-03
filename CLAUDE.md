# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Package manager is **bun** (`bun@1.3.11`).

- `bun dev`: dev server at http://localhost:3000
- `bun run build` / `bun start`: production build / serve
- `bun run lint`: `biome check` (lint, format check, import sorting). Use `bunx biome check --write` to auto-fix.
- `bun run format`: `biome format --write`

There is no test runner yet. Biome is the only linter; there is no ESLint or Prettier.

## Stack and architecture

- **Next.js 16.5 App Router** (`app/`), React 19.3, TypeScript strict, path alias `@/*` → repo root. `next.config.ts` turns on `cacheComponents`, `partialPrefetching` and `reactCompiler`, so don't add manual `useMemo`/`useCallback` for perf. With Cache Components, dynamic data must sit under `<Suspense>` or use `"use cache"`. Check `node_modules/next/dist/docs/` before relying on older Next.js APIs.
- Layouts are typed with the global `LayoutProps<"/">` / `PageProps` helpers, not hand-written prop types.
- **Styling:** Tailwind v4, loaded through the `@tailwindcss/turbopack` loader in `next.config.ts` (there's no PostCSS config or `tailwind.config`). Theme tokens are CSS variables in `app/globals.css` (`@theme inline`, oklch colors, `.dark` class variant), and that file starts with `@layer ui-sdk;`.
- **UI components:** shadcn CLI using the `ui-sdk-nova` style (`components.json`). Primitives come from `@ui-sdk/react/*` (e.g. `@ui-sdk/react/button`), not Radix. Add components with `bunx shadcn add <name>`, which puts them in `components/ui/`. Variants use `class-variance-authority`, and `cn` comes from the `cn` package (re-exported from `lib/utils.ts`). Icons: `lucide-react`.
