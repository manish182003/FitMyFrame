# FitMyFrames

Source for **fitmyframes.com**, a website that helps people find glasses that fit. Its free tools
are a fit scan, a face shape detector, a PD meter, a glasses size calculator, a real-size virtual
try-on, a prescription reader and a glasses-to-contacts calculator, plus guides, best-glasses,
hairstyle and beard pages for each face shape. All camera work
happens in the browser, and photos and camera frames are never uploaded or stored. The site
earns money through affiliate links to glasses stores, shown in a "frames in your size" finder.

- Stack: Astro 7 (static output), strict TypeScript, Tailwind CSS v4, vanilla TypeScript
  islands, MediaPipe Face Landmarker (served from `/public`), content collections.
- Hosting target: Cloudflare Workers static assets (`public/_headers` handles security, caching and noindex on
  `*.pages.dev`).
- Quality: ESLint, Prettier, Vitest (measurement maths), Playwright (end-to-end smoke tests),
  and a Lighthouse script.
- Background: `docs/decisions.md` records the architecture, the formulas and why each choice
  was made.

## Run it locally

New machine? Run `npm run setup` (see [`SETUP.md`](SETUP.md)). Project status and next steps for
agents and developers: [`CLAUDE.md`](CLAUDE.md).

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
| `npm run seo:audit`               | Static SEO audit of `dist/`: links, titles, H1, canonical, hreflang, JSON-LD, sitemap, internal links. Writes `docs/seo-audit-data.json`.                                                                          |
| `npm run deploy:dry`              | Builds and runs `wrangler deploy --dry-run` (checks `wrangler.jsonc`, uploads nothing)                                                                                                                             |
| `npm run deploy`                  | Builds, then `wrangler deploy` to Cloudflare Workers. **Do not run until launch sign-off.**                                                                                                                        |
| `npm run indexnow`                | Pings IndexNow (Bing, Yandex, …) with every sitemap URL. Run after a deploy.                                                                                                                                       |

## Deploy (when approved)

The site has **not** been deployed. It is set up for **Cloudflare Workers with static assets**
(`wrangler.jsonc`): no server code, free tier, custom domain on the apex, no `*.workers.dev` or
preview URLs. The full step-by-step guide – build settings, domain and www redirect, email
routing, Search Console, Bing/IndexNow and GA4 – is in [`docs/DEPLOY.md`](docs/DEPLOY.md).
Launch tasks for day 1, week 1 and month 1 are in `docs/launch-checklist.md`.

## Environment variables

| Name           | Required | Purpose                                                                                               |
| -------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `PUBLIC_GA_ID` | No       | GA4 measurement ID (`G-XXXXXXX`). When empty, no Google script loads; consent defaults are still set. |

Only `PUBLIC_*` variables reach the browser. Put secrets such as affiliate feed API tokens in
`.dev.vars` or CI secrets (both are git-ignored), never in `src/`.

## Project map

```text
src/
  config/site.ts          name, URL, contact email, owner, author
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
  _headers robots.txt site.webmanifest   (ads.txt, llms.txt, sitemaps are generated)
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

The site has no medical reviewer, and pages say so. Never add a reviewer name unless a real,
licensed person has actually reviewed the content and agreed to be named.

## Languages

English (no prefix) and Spanish (`/es/`) are published. Portuguese (Brazil), German, French and
Japanese have their URL slugs ready in `src/i18n/routes.ts` but are switched off.

- UI strings: `src/i18n/{lang}.json` (typed by `en.json`; `tests/unit/i18n.test.ts` checks keys and
  `{placeholders}` for every published language).
- Page content: `src/content/i18n/{pages,face-shapes,best-glasses}/{lang}/`. Guides and the
  hairstyle/beard pages stay English-only and are marked "(English)" in other languages.
- URLs: `src/i18n/routes.ts` (ASCII slugs per language). Every translated page renders the same
  view as English (`src/views/`), through `src/pages/[lang]/[...path].astro`.
- To switch a language on: fill its JSON dictionary and its 28 content files, then add it to
  `PUBLISHED_LOCALES` in `src/i18n/locales.ts`. Switcher, hreflang, sitemap, llms.txt and the
  404 page follow automatically. Keywords: `docs/i18n-keywords.md`.
- Medical and legal text must keep the English meaning. Have a native speaker review a language
  before you scale its content.

## Enabling ads

Ads are built but **off**. Placements exist only on content pages (after the intro, mid-article,
end of article, desktop sidebar), never on camera tools, above a tool or in the try-on. Space is
reserved so nothing shifts, and ad code loads only after a visitor grants `ad_storage` in the
cookie settings (Consent Mode v2).

**AdSense**

1. Get approved in AdSense (needs an account and a live site with content).
2. In `src/config/ads.ts` set `enabled: true`, `provider: 'adsense'`, `publisherId: 'pub-…'` and
   the ad-unit slot IDs per placement.
3. Add the AdSense domains listed in the comment in `astro.config.mjs` (`security.csp`) to the
   CSP. Without this, the browser blocks the ads.
4. Build: `/ads.txt` is generated from the config (it is empty while ads are off).
5. AdSense requires a certified consent platform (CMP) for EEA/UK/CH visitors. Our own banner
   handles Consent Mode v2, but Google requires a Google-certified CMP for personalized ads in
   those regions: add one (for example Google's own Privacy & messaging) before turning on ads there.
6. Update the privacy policy's cookie section (all languages) to name the ad partner.

**Ezoic / Mediavine** – set `provider` and `publisherId`, add their script domains to the CSP,
and redirect `/ads.txt` to their managed file with a `public/_redirects` line such as
`/ads.txt https://srv.adstxtmanager.com/19390/fitmyframes.com 301` (use the URL they give you),
then delete `src/pages/ads.txt.ts`.

## GA4 and DebugView

1. Create a GA4 property and a Web data stream for `https://fitmyframes.com`. Copy the
   measurement ID.
2. For local testing, put `PUBLIC_GA_ID=G-XXXXXXX` in `.env`, then run `npm run build` and
   `npm run preview`.
3. Open http://localhost:4321/?debug_mode=1 and click **Accept** on the cookie banner. In the
   EEA, UK and Switzerland, analytics stays off until you accept. Elsewhere it is on by default.
4. In GA4, open **Admin → DebugView**. You should see `page_view`, then the custom events as
   you use the site:

| Event                | When                        | Parameters                                                                                                                                                                          |
| -------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `consent_choice`     | Banner button clicked       | `choice`                                                                                                                                                                            |
| `scan_started`       | Camera or photo scan starts | `tool`, `source`                                                                                                                                                                    |
| `scan_completed`     | Scan finished               | `tool`, `input_method` (camera, photo, iris, card; never `source`, which GA reads as the traffic source), `face_shape`, `pd_bucket` (3 mm band), `frame_size`, `mode`, `confidence` |
| `tool_used`          | Non-camera tool used        | `tool` (`size_calculator`, `pd_ruler_print`, `pd_ruler_screen`) and flags                                                                                                           |
| `fit_profile_copied` | Fit Profile copied          | `has_pd`, `has_shape`                                                                                                                                                               |
| `frames_filter_used` | Finder filter changed       | `fit`, `tolerance`, `face_shape`, `frame_shape`, `store`, `results`                                                                                                                 |
| `affiliate_click`    | Store link clicked          | `store`, `frame_id`, `page`                                                                                                                                                         |
| `embed_code_copied`  | Chart embed code copied     | `asset`                                                                                                                                                                             |

5. In GA4, go to **Admin → Custom definitions** and register `face_shape`, `pd_bucket`, `tool`,
   `store`, `frame_id` and `page` as event-scoped dimensions. Mark `scan_completed` and
   `affiliate_click` as key events.

Analytics never receive images, exact measurements or typed input. Do not add any such
parameter.

## Still to replace

Status and next steps are in [`CLAUDE.md`](CLAUDE.md). Owner details, author and legal pages are
done (2026-12-06). Remaining:

- the real-face accuracy study for `/how-it-works/` (currently "testing in progress")
- affiliate IDs and tracking templates (`docs/affiliates.md`), after approvals
- the sample frames, replaced from approved product feeds
- `PUBLIC_GA_ID`
- `launched` and page dates, set to the real deploy date
- `public/ads.txt` (only if ads are ever added)
