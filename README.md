# whexy.com (whexy<sup>1999</sup>)

<p align="center">
<img src="https://img.shields.io/github/license/whexy/blog-1999?" />
<img src="https://github.com/whexy/blog-1999/actions/workflows/deploy.yml/badge.svg" />
<img src="https://img.shields.io/badge/Powered%20by-React-blue" />
</p>

<p align="center">
  Yet Another Blog system with <b>Next.js</b>
</p>

- Framework: Next.js 16 (App Router)
- Deployment: Cloudflare Workers via OpenNext and GitHub Actions
- Content: MDX compiled with [@mdx-js/mdx](https://mdxjs.com), Notion with [react-notion-x](https://github.com/NotionX/react-notion-x)
- Styling: Tailwind CSS

## Live Demo

- [Whexy's Blog](https://www.whexy.com)

## Overview

- `app/*` - All pages, layouts, static and dynamic routes, with [Next.js 13 Layouts RFC](https://nextjs.org/blog/layouts-rfc).
  - `app/posts/*` - Blog posts with **Markdown X** and server-side customized components.
  - `app/dyn/*` - Realtime updated posts (I call them "dynamic blogs") with **Notion** as the backend CMS.
- `components/*` - React components designed for boosting the reading experience.
- `lib/*` - Collection of helpful utilities or code for external services.
- `public/*` - Static assets including images, files, etc.
- `styles/*` - Customized code highlighting, LaTeX math support, and global CSS config.

### Deployment

GitHub Actions builds the Next.js site and checks the Worker bundle on pull requests and pushes to `main`. Pushes to `main` publish the checked bundle to the `blog-1999` Worker. Both `whexy.com` and `www.whexy.com` are Worker custom domains.

Configure the GitHub `Production` environment with the `CLOUDFLARE_ACCOUNT_ID` variable and a `CLOUDFLARE_API_TOKEN` secret with Individual Workers Editor access to `blog-1999`. CI publishes versions only. To change domains, update `cloudflare.config.ts` and run `cf workers triggers deploy --prebuilt` after building, using credentials with Workers Routes Write for the zone.

The optional Umami settings in `.env.example` are repository variables. GitHub supplies the build token for repository embeds. Use a clean checkout for production builds because OpenNext bundles local Next.js environment files.

```shell
pnpm install --frozen-lockfile
pnpm run build:worker
cf workers versions create --prebuilt --dry-run
```

OpenNext packages the Next.js server, then the Cloudflare Vite plugin writes the deployable bundle to `.cloudflare/output`. Posts, Typst diagrams, GitHub and Bilibili embeds, RSS and the sitemap are generated at build time. Notion pages refresh through the regional cache after ten minutes.

## Learn more

I've written a post discussing how to design a blog system.

- [构建自己的博客系统](https://www.whexy.com/posts/blog-diy) (in Chinese)

## Running Locally

```shell
$ git clone https://github.com/whexy/blog-1999.git
$ cd blog-1999
$ pnpm install
$ pnpm run dev
```

### With Nix

The project is Nix-managed using the [numtide/blueprint](https://numtide.github.io/blueprint/)
layout. A reproducible toolchain (Node.js 22, pnpm 10, TypeScript) is provided
via a flake devshell:

```shell
$ nix develop          # enter the dev shell, then `pnpm install && pnpm run dev`
$ nix flake check      # run lint + typecheck in a sandbox (offline)
$ nix fmt              # format the tree (prettier + nixfmt via treefmt)
```

Entering the dev shell installs [git-hooks.nix](https://github.com/cachix/git-hooks.nix)
pre-commit hooks (treefmt formatting, ESLint, `tsc`, nil/statix), which then run
on every `git commit`.

With [direnv](https://direnv.net), the dev shell loads automatically on `cd`:

```shell
$ direnv allow         # one-time, picks up .envrc
```

The Nix files live under `nix/` (`devshell.nix`, `formatter.nix`, `treefmt.nix`,
`pre-commit-check.nix`, `checks/`, `packages/`).

## Cloning / Fork

Please follow the MIT license and remove all of my personal information (resume, blog posts, images, etc.).

## Special Thanks

The blog system is inspired by Leerob, the Director of Developer Relations at Vercel. His Next.js blog repo: [https://github.com/leerob/leerob.io](https://github.com/leerob/leerob.io)
