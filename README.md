# FitMyFrames

Source for **fitmyframes.com**, a website that helps people find glasses that fit. Its free tools
are a fit scan, a face shape detector, a PD meter, a glasses size calculator, a real-size virtual
try-on, a prescription reader and a glasses-to-contacts calculator, plus guides, best-glasses,
hairstyle and beard pages for each face shape. All camera work
happens in the browser, and photos and camera frames are never uploaded or stored. The site
earns money through affiliate links to glasses stores, shown in a "frames in your size" finder.

- Stack: Astro 7 (static output), strict TypeScript, Tailwind CSS v4, vanilla TypeScript
  islands, MediaPipe Face Landmarker (served from `/public`), content collections.
- Hosting target: Cloudflare Pages (`public/_headers` handles security, caching and noindex on
  `*.pages.dev`).
- Quality: ESLint, Prettier, Vitest (measurement maths), Playwright (end-to-end smoke tests),
  and a Lighthouse script.
- Background: `docs/decisions.md` records the architecture, the formulas and why each choice
  was made.

## Run it locally

You need Node 22.12+ (developed on Node 24) and npm.

```sh
npm install            # also copies the MediaPipe WASM runtime into public/wasm (postinstall)
cp .env.example .env   # optional – see "Environment variables"
npm run dev            # http://localhost:4321
```

The project's agent instructions (AGENTS.md) also allow `astro dev --background`, controlled
with `astro dev stop`, `astro dev status` and `astro dev logs`.

Browsers only allow camera access on `localhost` or HTTPS. To test on a phone, run
`npm run dev -- --host` and open the site through an HTTPS tunnel, or deploy a preview.

## Scripts

| Command                           | What it does                                                                                                                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`                     | Dev server with hot reload                                                                                                                                                                                         |
| `npm run build`                   | `astro check` (types and content schemas), then the static build into `dist/`                                                                                                                                      |
| `npm run preview`                 | Serves `dist/` at http://localhost:4321                                                                                                                                                                            |
| `npm test`                        | Vitest unit tests (`tests/unit`): PD, face shape and frame size maths                                                                                                                                              |
| `npm run test:e2e`                | Playwright tests (`tests/e2e`) against `npm run preview` on port 4324. Build first, and stop any other `astro preview` (Astro runs one per project). On a new machine, run `npx playwright install chromium` once. |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                                                                                                                                                                  |
| `npm run lighthouse`              | Serves the existing `dist/` (build first) and saves Lighthouse reports to `docs/lighthouse/`                                                                                                                       |
| `node scripts/audit-site.mjs`     | Full-site audit: sideways scroll, alt text, tap targets, console errors, broken links. Needs `npx astro preview --port 4323` running.                                                                              |
| `npm run deploy`                  | Builds, then runs `wrangler pages deploy`. **Do not run until launch sign-off.**                                                                                                                                   |

## Deploy (when approved)

The site has **not** been deployed. When you are ready:

1. Create a Cloudflare account and a Pages project named `fitmyframes`. This needs an account
   but is free. The site will also be reachable on `fitmyframes.pages.dev`, which
   `_headers` marks as noindex.
2. Run `npx wrangler login` once, then `npm run deploy`. Alternatively, connect the Git repo in
   the Cloudflare dashboard with build command `npm run build`, output directory `dist`, and
   environment variable `NODE_VERSION=24`.
3. Add the custom domain `fitmyframes.com` (and `www`, redirecting to the apex) in
   Pages → Custom domains.
4. Set `PUBLIC_GA_ID` under Pages → Settings → Environment variables (Production), then
   redeploy. `PUBLIC_*` values are baked in at build time.

Follow `docs/launch-checklist.md` for everything around launch.

## Environment variables

| Name           | Required | Purpose                                                                                               |
| -------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `PUBLIC_GA_ID` | No       | GA4 measurement ID (`G-XXXXXXX`). When empty, no Google script loads; consent defaults are still set. |

Only `PUBLIC_*` variables reach the browser. Put secrets such as affiliate feed API tokens in
`.dev.vars` or CI secrets (both are git-ignored), never in `src/`.

## Project map

```text
src/
  config/site.ts          name, URL, email, reviewer placeholder, author
  config/affiliates.ts    store registry (all disabled until programs approve)
  content/pages/*.md      copy, FAQ, sources and HowTo for every tool, data and legal page
  content/face-shapes/    the 7 face shape guides (MDX)
  content/frames/         frames.json catalog (SAMPLE entries for now)
  content/best-glasses/   best-glasses pages for the 7 shapes
  content/style-guides/   hairstyle and beard pages (14)
  content/guides/         guide articles (category, related, optional permalink)
  lib/measure/            pure measurement maths (unit-tested)
  lib/vision/             MediaPipe loader, camera, scan session
  lib/tryon/              try-on geometry and frame styles (unit-tested)
  lib/rx/                 prescription parser and vertex maths (unit-tested)
  lib/art/                face/frame and hair/beard line art (SVG strings)
  scripts/tryon/          try-on controller
  lib/seo/                meta, JSON-LD builders, OG image renderer, route list
  components/ layouts/ pages/
public/
  _headers robots.txt ads.txt site.webmanifest
  models/face_landmarker.task   (wasm/ is copied in at install)
docs/                     decisions, content brief, frames feed, launch checklist, Lighthouse
tests/unit tests/e2e
```

## Adding or editing frames

Edit `src/content/frames/frames.json`. Each entry needs lens width, bridge and temple length in
millimeters, a shape, a store id from `src/config/affiliates.ts` and the product URL. The build
fails with a clear message if an entry is invalid. Remove the `"sample": true` entries when real
products go in.

`docs/frames-feed.md` covers the full field list, how to turn on a store's affiliate tracking,
how to import an affiliate product feed, and the rules for using product images.

## Editing content

Read `docs/content-brief.md` first. Every page's title, description, direct answer, FAQ and
sources live in its front-matter, and the schema enforces title ≤ 60 characters and description
≤ 155 characters. Every health number must appear in that page's `sources`.

To add a medical reviewer, fill in `reviewer` in `src/config/site.ts` (real, consenting,
licensed person only). The "Medical review: pending" line and the reviewer schema then update
automatically.

## Adding a language (Phase 3)

The structure is ready, but only English exists today.

1. In `astro.config.mjs` → `i18n.locales`, add the code, for example `'es'`. Keep
   `prefixDefaultLocale: false` so English URLs stay as they are.
2. In `src/i18n/index.ts`, add the locale to `LOCALES`. Create `src/i18n/es.ts` exporting the
   same keys as `en.ts`. TypeScript flags any missing key.
3. Content: add `src/content/pages/es/*.md` and `src/content/face-shapes/es/*.mdx` with
   `lang: es`. The `pages` loader already globs subfolders, but the face shape loader only
   matches top-level files, so widen its pattern to `**/*.{md,mdx}`.
4. Pages: add `src/pages/es/…` routes that call the same layouts with the Spanish entries, or
   use one `[...locale]` route. Use `localizePath()` and `t()` for links and UI strings.
5. SEO: add `hreflang` alternates in `src/components/layout/SEO.astro` and the sitemap
   integration's `i18n` option. Translate `llms.txt` only if you want a localized summary.
6. Tool text in `src/scripts/render.ts` is English today. Route those strings through `t()`
   as part of the same step.

## GA4 and DebugView

1. Create a GA4 property and a Web data stream for `https://fitmyframes.com`. Copy the
   measurement ID.
2. For local testing, put `PUBLIC_GA_ID=G-XXXXXXX` in `.env`, then run `npm run build` and
   `npm run preview`.
3. Open http://localhost:4321/?debug_mode=1 and click **Accept** on the cookie banner. In the
   EEA, UK and Switzerland, analytics stays off until you accept. Elsewhere it is on by default.
4. In GA4, open **Admin → DebugView**. You should see `page_view`, then the custom events as
   you use the site:

| Event                | When                        | Parameters                                                                                  |
| -------------------- | --------------------------- | ------------------------------------------------------------------------------------------- |
| `consent_choice`     | Banner button clicked       | `choice`                                                                                    |
| `scan_started`       | Camera or photo scan starts | `tool`, `source`                                                                            |
| `scan_completed`     | Scan finished               | `tool`, `source`, `face_shape`, `pd_bucket` (3 mm band), `frame_size`, `mode`, `confidence` |
| `tool_used`          | Non-camera tool used        | `tool` (`size_calculator`, `pd_ruler_print`, `pd_ruler_screen`) and flags                   |
| `fit_profile_copied` | Fit Profile copied          | `has_pd`, `has_shape`                                                                       |
| `frames_filter_used` | Finder filter changed       | `fit`, `tolerance`, `face_shape`, `frame_shape`, `store`, `results`                         |
| `affiliate_click`    | Store link clicked          | `store`, `frame_id`, `page`                                                                 |
| `embed_code_copied`  | Chart embed code copied     | `asset`                                                                                     |

5. In GA4, go to **Admin → Custom definitions** and register `face_shape`, `pd_bucket`, `tool`,
   `store`, `frame_id` and `page` as event-scoped dimensions. Mark `scan_completed` and
   `affiliate_click` as key events.

Analytics never receive images, exact measurements or typed input. Do not add any such
parameter.

## Placeholders to replace before launch

Each item is listed in `docs/launch-checklist.md`. (The logo is done: `public/logo.svg`; after changing it, run `node scripts/generate-icons.mjs`.)

- the medical reviewer
- the guide author (`site.guideAuthor`; guides fall back to the Editorial Team)
- the real-face accuracy study for `/how-it-works/` (currently "testing in progress")
- the legal name and address in the privacy policy and terms
- affiliate IDs and tracking templates
- `PUBLIC_GA_ID`
- the sample frames
- email routing for hello@fitmyframes.com
- `public/ads.txt` (only if ads are ever added)
