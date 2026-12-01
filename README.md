# Soup — company and project catalogue

A static, data-driven company website for Soup. It introduces the company to non-technical visitors, shows every project on one page, and gives each project a complete detail page. All company and project copy is loaded at runtime from `./site.json`; the compiled application contains interface labels only.

deployed website: https://soup-frontend-kappa.vercel.app/

## Run locally

Node.js 20+ is recommended. Install the pinned development dependencies and start Vite:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The site fetches `site.json`, so use an HTTP server rather than opening `index.html` with `file://`.

## Test and build

```bash
npm run test
npm run build
npx playwright install chromium
npm run verify
```

`npm run test` runs Vitest unit tests for data normalization and safe URLs. `npm run verify` serves the static build and checks the public, stress, generated 40-project and minimal datasets at 320, 360, 768 and 1440 CSS pixels. It checks project coverage, detail summaries, unsafe links, browser errors, requests, overlaps and horizontal overflow.

Use `npm ci` for repeatable installs: `package-lock.json` is committed.

## Production build and packaging

```bash
npm run build
npm run preview
```

The build type-checks with `tsc`, then esbuild bundles the app into one script and one stylesheet. It assembles a self-contained `dist/` directory with `index.html` at its root, `site.json`, local images and self-hosted fonts. The preview server is available at `http://127.0.0.1:4178/`. For a release archive, create a ZIP from the *contents* of `dist`, not from the enclosing folder:

```bash
# macOS / Linux
cd dist && zip -r ../dist.zip .

# Windows PowerShell, from the repository root
Compress-Archive -Path .\dist\* -DestinationPath .\dist.zip -Force
```

Verify with `tar -tf dist.zip`: `index.html` must appear at the archive root. A production deployment must serve the files as static assets; no backend or rewrite rules are required because routing uses URL hashes.

**Current public company site:** https://trysoup.dev/ (the new catalogue build in this repository is not separately deployed).

## Repository layout

```text
public/       original site.json and local images from the supplied kit
fixtures/     stress, generated-40 and minimal datasets
src/data/     runtime loading and data normalization
src/lib/      DOM, formatting, URL safety and status helpers
src/components/ shared UI components
src/views/    home, project and not-found views
src/styles/   design tokens, base styles, component styles, self-hosted font faces
src/fonts/    Inter and JetBrains Mono variable WOFF2 subsets with licences
scripts/      build assembly, static server, fixture generator and verification
tests/        Vitest unit tests
```

## Design direction

The visual direction is an editorial developer-tool catalogue. The reference study used human-authored templates and their published previews: [Human+Machine by BYQ Studio](https://webflow.com/templates/html/humanmachine-website-template) for bold typographic hierarchy and modular project pages; [Tessel by Masterthemes](https://www.flowfav.com/template/minimal-saas-technology-webflow-website-template) for restrained whitespace and product-led composition; and [Planar by Medium Rare](https://webflow.com/templates/html/planar-website-template) for reusable visual tiles that explain software without generic stock imagery. No template assets or proprietary components were copied.

The live [TrySoup website](https://trysoup.dev/) provides the content and interaction direction: a direct product promise, installation commands, a numbered getting-started flow, distinct capability areas, measured research evidence, hardware requirements and FAQs. This catalogue extends that approach with status-led project browsing, an availability index, full project records and command-focused detail sections. The warm paper surfaces, terracotta accent and ink-dark technical panels retain the Soup mark already present in the supplied kit.

A separate future-product direction document is included at [`docs/future-trysoup-site-direction.md`](docs/future-trysoup-site-direction.md). It maps the current product-site flow into a more complete command-first product experience without confusing that future redesign with this catalogue deliverable.

The implementation uses strict TypeScript DOM modules and plain CSS, with Vite as the local development server and TypeScript's compiler plus a small assembly script for the static production build. This is a documented alternative to the brief's Preact preference: the interface is a mostly read-only catalogue with a small number of local filters and theme controls, so native DOM rendering avoids a framework runtime while keeping every route and dataset behavior explicit. It deliberately avoids a UI kit, CDN, hosted fonts and external image requests. Inter and JetBrains Mono (SIL Open Font License, licences in `src/fonts/`) are self-hosted as variable WOFF2 subsets for Latin, Latin Extended and Cyrillic; other scripts fall back to local system fonts. Images with a cross-origin URL are never requested, so the page makes no network calls outside its own origin; a plain link to such an image is shown on the project page instead. The `site.json` and `soup-wall-mark.svg` files are restored from the original starter kit.

AI assistance was used to help analyze the design references, draft and revise implementation code, and create verification checks. Company and project statements remain sourced from the supplied JSON and the live public website; no unsupported company claims were added to the runtime dataset.
