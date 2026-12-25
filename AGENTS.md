# Agent Guidelines for blog-1999

## Project Overview

Next.js (App Router) blog system with MDX content and Notion CMS integration. Uses TypeScript, Tailwind CSS v4, React 19, and server-side rendering. The toolchain is Nix-managed (Node 22 / pnpm 10).

## Build & Development Commands

```bash
pnpm install
pnpm run dev           # http://localhost:3000
pnpm run lint
pnpm run lint:fix      # also fixes formatting
pnpm run build
pnpm run build:worker  # what CI builds; includes next build

# Opt-in Tailwind design-system audit (warnings only)
pnpm run lint:tailwind
```

### Nix (Blueprint layout)

The repo is Nix-managed via [numtide/blueprint](https://numtide.github.io/blueprint/),
with all Nix files under `nix/` (prefix configured in `flake.nix`).

```bash
nix develop        # reproducible dev shell (Node 22, pnpm 10) + installs git hooks
nix flake check    # runs lint + typecheck checks in an offline sandbox
nix fmt            # treefmt: prettier (project) + nixfmt (*.nix)
```

With [direnv](https://direnv.net), `.envrc` (`use flake`) auto-loads the dev
shell on `cd` (run `direnv allow` once).

- `nix/packages/pnpm-deps.nix` - offline pnpm dependency store, exposed as
  `packages.<system>.pnpm-deps` (a fixed-output derivation). **When
  `pnpm-lock.yaml` changes, the `hash` here must be regenerated**: set it to
  `pkgs.lib.fakeHash`, run a build, copy the `got:` hash.

### Testing

- No automated test suite currently configured
- Manual testing via `pnpm run dev` and browser verification
- Type checking via TypeScript compiler: `npx tsc --noEmit`
- Offline lint + typecheck: `nix flake check`
- Before committing, run `pnpm run lint`, `npx tsc --noEmit` and
  `pnpm run build`, and check the change in a browser

## Naming Conventions

- **Components**: PascalCase (`WelcomeCard.tsx`, `PostPage.tsx`)
- **Utilities**: camelCase (`blog.ts`, `postPictures.ts`)
- **React Components**: PascalCase, default export
- **Constants**: camelCase (not SCREAMING_SNAKE_CASE)
- **Type suffix**: Use `type` keyword for aliases, `interface` for object shapes

## Import Style

### Order

1. React/Next.js imports
2. Third-party packages
3. Path alias imports (`@/...`)
4. Relative imports (`./`, `../`)
5. Asset imports (images, styles)

## Styling with Tailwind

- **Design system first**: the site uses Frost (see "Design rules
  (Frost)" below). Tokens live in `styles/frost/tokens.css`, component
  classes (`glass-card`, `panel`, `paper`, `btn-glass`, `bubble`,
  `segmented`, `nav-link`, ...) in `styles/frost/components.css`, code
  styling in `styles/frost/code.css` and `prism-gruvbox.css`. These
  files are copied unchanged from the `frost` skill; do not edit them
  here. `styles/globals.css` only imports them.
- Tailwind's default palette is emptied, so an undeclared color
  class silently generates no CSS
- Custom fonts: `font-title` (Lato), `font-article` (Fira Sans, then Noto Sans SC), `font-mono` (JetBrains Mono)
- Dark mode: follows the system (`prefers-color-scheme`) through the
  tokens alone; there is no theme switch. Never write `dark:`.
  Third-party renderers that take a theme prop (Notion, giscus) read
  it from `useColorScheme()` in `lib/useColorScheme.ts`

## Content Management

See "Writing a post" in `README.md` for the post format.

## Common Gotchas

1. **Image optimization**: Always use `next/image` for images
2. **Font loading**: Fonts are configured in `lib/fonts.ts`
3. **Path aliases**: Use `@/` imports, not relative paths across directories
4. **Caching**: `lib/blog.ts` caches parsed posts in production only;
   development reads them again on every call
5. **Date handling**: `publishDate` is date-only; pre-2022 posts are
   Beijing time, later posts Chicago time
6. **pnpm config**: Dependency `overrides` / `onlyBuiltDependencies` live in
   `pnpm-workspace.yaml` (pnpm 10), not the deprecated `pnpm` field in
   `package.json`.
7. **`next-env.d.ts`**: Tracked on purpose (it provides the image module
   types `tsc --noEmit` needs on a fresh checkout and in the Nix
   typecheck). `next dev` / `next build` rewrite its routes import; don't
   commit that churn.
8. **Null checks are off**: `strictNullChecks` is disabled, so `tsc` does
   not report missing null handling.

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
