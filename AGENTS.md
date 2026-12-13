# Agent Guidelines for blog-1999

This document provides coding agents with essential information about the blog-1999 codebase.

## Project Overview

Next.js (App Router) blog system with MDX content and Notion CMS integration. Uses TypeScript, Tailwind CSS v4, React 19, and server-side rendering. The toolchain is Nix-managed (Node 22 / pnpm 10).

## Build & Development Commands

```bash
# Install dependencies (uses pnpm 10)
pnpm install

# Development server (http://localhost:3000)
pnpm run dev

# Production build
pnpm run build

# Start production server
pnpm run start

# Lint all files (ESLint flat config)
pnpm run lint

# Auto-fix lint/formatting issues
pnpm run lint:fix

# Opt-in Tailwind design-system audit (warnings only)
pnpm run lint:tailwind
```

### Nix (Blueprint layout)

The repo is Nix-managed via [numtide/blueprint](https://numtide.github.io/blueprint/),
with all Nix files under `nix/` (prefix configured in `flake.nix`).

```bash
nix develop        # reproducible dev shell (Node 22, pnpm 10, TypeScript) + installs git hooks
nix flake check    # runs lint + typecheck checks in an offline sandbox
nix fmt            # treefmt: prettier (project) + nixfmt (*.nix)
```

With [direnv](https://direnv.net), `.envrc` (`use flake`) auto-loads the dev
shell on `cd` (run `direnv allow` once).

- `nix/devshell.nix` - default dev shell; its shellHook installs the git-hooks.
- `nix/formatter.nix` + `nix/treefmt.nix` - `nix fmt` (shared treefmt config).
- `nix/pre-commit-check.nix` - [git-hooks.nix](https://github.com/cachix/git-hooks.nix)
  config (treefmt, eslint, tsc, nil, statix). Devshell-only (not a flake check),
  because eslint/tsc/prettier need the project-local `node_modules`. Runs on
  every `git commit`; the generated `.pre-commit-config.yaml` is gitignored.
- `nix/checks/{lint,typecheck}.nix` - flake checks (consume the deps package via
  `perSystem.self.pnpm-deps`). These provide the offline/CI lint+typecheck
  coverage that the working-tree git hooks cannot run in the sandbox.
- `nix/packages/pnpm-deps.nix` - offline pnpm dependency store, exposed as
  `packages.<system>.pnpm-deps` (a fixed-output derivation). **When
  `pnpm-lock.yaml` changes, the `hash` here must be regenerated**: set it to
  `pkgs.lib.fakeHash`, run a build, copy the `got:` hash.

### Testing

- No automated test suite currently configured
- Manual testing via `pnpm run dev` and browser verification
- Type checking via TypeScript compiler: `npx tsc --noEmit`
- CI-style verification: `nix flake check` (lint + typecheck, fully offline)

## Code Style & Formatting

### Prettier Configuration

- **Print Width**: 70 characters
- **Indentation**: 2 spaces, no tabs
- **Quotes**: Double quotes for strings
- **Semicolons**: Required
- **Trailing Commas**: Always (ES5+ compatible)
- **Arrow Functions**: Avoid parentheses when possible (`x => x`)
- **Bracket Spacing**: Enabled (`{ foo }` not `{foo}`)
- **JSX**: Brackets on same line as last prop
- **Plugins**: prettier-plugin-tailwindcss (auto-sorts classes)

### ESLint Rules

- **Flat config**: `eslint.config.mjs` (ESLint 9 flat config; the legacy
  `.eslintrc.json` has been removed)
- Composes: `@eslint/js` recommended, `eslint-config-next` (core-web-vitals +
  typescript), `typescript-eslint` recommended, and
  `eslint-plugin-prettier/recommended`
- **Unused vars**: Error
- **Explicit any**: Error (avoid `any` type)
- Prettier integration enabled
- Run directly with `pnpm run lint` (`eslint .`); `next lint` is removed in
  Next 16

## TypeScript Configuration

### Strict Mode

- `strict: false` (permissive mode)
- `strictNullChecks: false`
- Use optional chaining (`?.`) and nullish coalescing (`??`) liberally

### Path Aliases

```typescript
@/components/* → components/*
@/lib/*        → lib/*
@/data/*       → data/*
@/public/*     → public/*
```

### Target & Module

- Target: ES2017
- Module: esnext, bundler resolution (set by Next 16)
- JSX: react-jsx (React 17+ transform)

## Project Structure

```
app/               - Next.js 13+ App Router pages
  (root)/          - Main site pages with root layout
  (dyn)/           - Dynamic Notion-based content
components/        - React components
  UI/              - User interface components
  MDX/             - MDX content components
  Scripts/         - Analytics and scripts
  Layouts/         - Layout components
  Widgets/         - Reusable widgets
lib/               - Utilities and external service integrations
data/              - Static content (MDX blog posts, metadata)
  blog/            - MDX blog post files
public/            - Static assets (images, files, etc.)
styles/            - Global CSS, Prism themes, KaTeX styles
```

## Naming Conventions

### Files & Directories

- **Components**: PascalCase (`WelcomeCard.tsx`, `PostPage.tsx`)
- **Utilities**: camelCase (`blog.ts`, `spotify.ts`)
- **Directories**: PascalCase for component folders, lowercase for utility folders
- **Route Segments**: Next.js conventions (`[lang]`, `(root)`, `layout.tsx`, `page.tsx`)

### Code

- **React Components**: PascalCase, default export
- **Functions**: camelCase
- **Types/Interfaces**: PascalCase
- **Constants**: camelCase (not SCREAMING_SNAKE_CASE)
- **Type suffix**: Use `type` keyword for aliases, `interface` for object shapes

## Import Style

### Order (enforced by prettier-plugin-tailwindcss)

1. React/Next.js imports
2. Third-party packages
3. Path alias imports (`@/...`)
4. Relative imports (`./`, `../`)
5. Asset imports (images, styles)

### Example

```typescript
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { somePackage } from "some-package";
import ComponentName from "@/components/UI/ComponentName";
import { utilFunction } from "@/lib/utils";
import helloPic from "@/public/img/face.png";
```

## Component Patterns

### Server Components (default)

- Use async/await for data fetching
- No useState, useEffect, or browser APIs
- Access file system, environment variables directly

### Client Components

- Add `"use client"` directive at top
- Use for interactivity, hooks, browser APIs

### Props & Types

```typescript
interface ComponentProps {
  title: string;
  description?: string; // optional
  children?: React.ReactNode;
}

const Component = ({
  title,
  description = "default",
}: ComponentProps) => {
  // implementation
};

export default Component;
```

## Styling with Tailwind

- **Design system first**: the site uses Frost (see "Design rules
  (Frost)" below). Tokens live in `styles/frost/tokens.css`, component
  classes (`glass-card`, `panel`, `paper`, `btn-glass`, `bubble`,
  `segmented`, `nav-link`, ...) in `styles/frost/components.css`, code
  styling in `styles/frost/code.css` and `prism-gruvbox.css`. These
  files are copied unchanged from the `frost` skill; do not edit them
  here. `styles/globals.css` only imports them.
- Use Tailwind utility classes for one-off layout/spacing
- Colors: semantic tokens only (`text-ink-muted`, `bg-canvas`,
  `border-rule`, `bg-accent`, ...); Tailwind's default palette is
  emptied, so an undeclared color generates no CSS
- Custom fonts: `font-title` (Lato), `font-article` (Fira Sans, then Noto Sans SC), `font-mono` (JetBrains Mono)
- Responsive: mobile-first (`sm:`, `md:`, `lg:`)
- Dark mode: follows the system (`prefers-color-scheme`) through the
  tokens alone; there is no theme switch. Never write `dark:`.
  Third-party renderers that take a theme prop (Notion, giscus) read
  it from `useColorScheme()` in `lib/useColorScheme.ts`

## Error Handling

- Use try/catch for async operations
- Throw errors with descriptive messages
- Return `undefined` or `null` for missing data (not errors)
- Use optional chaining for potentially undefined values

```typescript
export function getBlogPost(slug: string): BlogPost | undefined {
  const all = getAllBlogPosts();
  return all.find(p => p.slug === slug) ?? undefined;
}
```

## Content Management

### MDX Blog Posts

- Each `data/blog/<slug>/` directory holds one post.
- Put shared `publishDate`, optional `featured`, and localized `en` / `zh` entries (title, summary, optional series) in `metadata.yaml`.
- Write each available translation in `en.md` or `zh.md` without frontmatter. Both support MDX components.
- Store local images and diagrams in the post's `pics/` directory and reference them as `pics/name.png`.
- Access via `lib/blog.ts`: `getAllBlogPosts()`, `getBlogPost(slug, lang)`

### Notion Integration

- Dynamic content in `app/(dyn)/` routes
- Uses `react-notion-x` for rendering

## Common Gotchas

1. **No `any` types**: ESLint will error on explicit `any`
2. **Image optimization**: Always use `next/image` for images
3. **Font loading**: Fonts configured in `app/(root)/layout.tsx`
4. **Path aliases**: Use `@/` imports, not relative paths across directories
5. **Caching**: Blog posts are parsed once and cached in memory by
   `lib/blog.ts`
6. **Date handling**: `publishDate` is date-only; pre-2022 posts are
   Beijing time, later posts Chicago time
7. **pnpm config**: Dependency `overrides` / `onlyBuiltDependencies` live in
   `pnpm-workspace.yaml` (pnpm 10), not the deprecated `pnpm` field in
   `package.json`.
8. **Nix deps hash**: After changing `pnpm-lock.yaml`, regenerate the hash in
   `nix/packages/pnpm-deps.nix` or `nix flake check` will fail.
9. **`next-env.d.ts`**: Tracked on purpose (it provides the image module
   types `tsc --noEmit` needs on a fresh checkout and in the Nix
   typecheck). `next dev` / `next build` rewrite its routes import; don't
   commit that churn.

## Before Committing

1. Run `pnpm run lint` to catch issues
2. Verify TypeScript: `npx tsc --noEmit`
3. Test in browser with `pnpm run dev`
4. Ensure build succeeds: `pnpm run build`
5. Or run all checks at once: `nix flake check`

## Design rules (Frost)

This project uses Frost, the design language of www.whexy.com. Values
live in `styles/frost/tokens.css`; modes, components and blocks are
described by the `frost` skill, which also holds the page, component
and review procedures. Load it for any UI work.

- Decide each screen's mode first: content (posts, docs, profile; the blog) or dashboard (data, admin, tools, monitoring). Ask when a screen mixes both. Each mode has its own blocks, motion and limits, and borrowing across them is how a calm page turns busy or a dashboard turns cramped.
- Take every color, radius, shadow and font from `tokens.css`, and never write a hex code, px value or arbitrary `[...]` class outside it. A stray value is how a design drifts one screen at a time.
- Write semantic tokens (`text-ink-muted`, `bg-canvas`, `border-line`, `outline-accent`), not primitives (`text-neutral-500`). Names that say what a value is for survive a palette change and a theme switch.
- Make every screen work in light and dark through tokens alone: never write `dark:` or `prefers-color-scheme`, and set `data-theme` only on `<html>`. A page that decides its own dark values drifts from every other page; if a value must differ by theme and no token does, ask.
- Paint terminals, consoles, logs and code with `bg-terminal text-on-terminal`, never `bg-ink`/`text-on-ink`. Ink is text and turns near-white in dark; the terminal surface stays dark in both themes, as shell colors need.
- Use only the `neutral` grays. Warm or cool grays fight the colored glow behind the glass.
- Reach for a Frost class (`glass-card`, `panel`, `paper`, `btn-glass`, `segmented`, `badge`, `data-table`, …) before writing utilities, and promote a pattern into `components.css` once it repeats three times. One definition keeps every instance identical.
- Put long-form text, data and forms on opaque surfaces (`paper`, `dialog`, `drawer`, `popover`), never on glass. Blurred, tinted backgrounds cost legibility.
- Use `accent` (the dusty rose) only for link highlighting, focus rings, text selection and a selected chart range. A single functional color stays meaningful only if it is never decoration.
- Use `ok`, `warn` and `danger` only for the state of something (healthy, near a limit, failed), only in dashboard mode, and only through `badge`, `chip`, `notice`, `meter`, `error-text` or `btn-danger`. Color that marks state cannot also mark identity or decoration.
- Keep decoration behind glass: tints and blobs at low opacity, `-z-10`, with content in `relative z-10`; content cards use the pastel recipe, dashboard cards the mid-tone one, and `canvas-glow` is for dashboards only. Text and controls stay neutral so the page reads calm.
- In charts, color means identity only: give each entity a `series-N` slot in order and keep it across the page, draw totals in `series-total`, and never color text. A hue that also meant size, rank or good/bad could no longer say which entity it is.
- Draw charts on `paper`, never on glass, following `references/charts.md` in the `frost` skill, and color SVG marks through CSS variables so a theme switch needs no redraw. Thin lines lose legibility over a blurred background.
- Give depth with light, not lines: hairline `line` borders and `shadow-sm shadow-black/5`, never heavy borders or dark shadows. Heavy edges break the frosted look.
- Keep content pages in the single `max-w-content` (720px) column; dashboards use the full-width Dashboard shell. One column is the site's reading rhythm, and data needs the room.
- Make page-level surfaces square and edge to edge below `sm`, and step the radius down when nesting (3xl > 2xl > xl > lg). Phone screens are too narrow to spend on gutters, and nested equal radii look misaligned.
- Use `text-sm` as the UI size, `font-title` (Lato) for headings and controls, and `font-article` (Fira Sans) for reading text. Two families with fixed jobs keep chrome and content distinct.
- Animate with `duration-150` for color and `duration-200` for everything else, never lift past `scale-[1.02]`, and let the base layer's reduced-motion rule stand. Calm motion is part of the look.
- While a dashboard loads, keep the old content dimmed (`aria-busy` on the shell, `busy-fade`, `busy-spin`), never a blank page or skeletons. Readers keep their place, and the page stays readable between answers.
- Give every interactive element a visible focus: the accent ring comes from the base layer; never remove it. Keyboard users need to see where they are.
- Build only states and variants that exist in the component reference. An agent that sees a documented-but-unbuilt variant will keep reaching for it.
- When a decision is listed in the open questions, ask the user before choosing. Reasonable guesses quietly become the design.
