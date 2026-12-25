# CLAUDE.md – FitMyFrames handoff

Read this first. It tells an AI agent (or a new developer) what this project is, how it is built,
the rules it must keep, what has been done, and what to do next. Last updated **2026-12-06**.

@AGENTS.md

## 1. What this is

**fitmyframes.com**: a free, static website that helps US shoppers find glasses that fit.

- **Tools (all in the browser, nothing uploaded):** fit scan, face shape detector, PD
  (pupillary distance) meter, printable/on-screen PD ruler, glasses size calculator, real-size
  virtual try-on, prescription reader, glasses-to-contacts calculator, and a "frames in your size" finder.
- **Content:** 7 face-shape guides, 7 "best glasses for X face" pages, 14 hairstyle/beard
  pages, 14 guides, data pages (average PD, face shape chart), legal pages. English plus Spanish
  (`/es/`). pt-BR, de, fr and ja are prepared but switched off.
- **Money:** affiliate links to glasses stores (none approved yet). Ads are built but off.
- **Owner:** Manish Joshi (India), contact **gyaniexpert@gmail.com**. Not an eye care
  professional, and there is **no medical reviewer**.
- **GitHub:** https://github.com/manish182003/FitMyFrame (default branch `main`).

## 2. Stack and commands

Astro 7 (static output, `trailingSlash: 'always'`), strict TypeScript, Tailwind CSS v4 (tokens
in `src/styles/global.css`), vanilla TS islands (no UI framework), MediaPipe Face Landmarker
(model in `public/models/`, WASM copied to `public/wasm/` at install), Astro content collections
(`src/content.config.ts`), Vitest and Playwright. Hosting: Cloudflare Workers static assets
(`wrangler.jsonc`).

| Command                         | Use                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run setup`                 | First-time setup on a new machine (see SETUP.md)                                          |
| `npx astro dev --background`    | Dev server at http://localhost:4321. Stop with `npx astro dev stop`                       |
| `npm test`                      | Unit tests (146): measurement maths, try-on geometry, rx, i18n keys                       |
| `npm run build`                 | `astro check` + static build to `dist/` (about 45 s, ~115 pages). Must show 0 errors, 0 warnings |
| `npm run test:e2e`              | Playwright (186 tests) against a preview on port 4324. Build first, stop other previews   |
| `npm run lint` / `npm run format` | ESLint / Prettier. Run Prettier before committing                                       |
| `npm run seo:audit`, `npm run lighthouse` | Static SEO audit of `dist/`; Lighthouse reports                                 |
| `npm run deploy:dry`            | Checks the Workers config, uploads nothing                                                |
| `npm run deploy`                | **Production deploy. Only when the owner explicitly says so.**                            |

The dev environment is Windows (PowerShell and Git Bash). Scratch scripts go in `scripts/_*.mjs`
(git-ignored). To render browser-only modules for a visual check, start the dev server and
`import('/src/lib/...')` from a Playwright page.

## 3. Map

```text
src/config/site.ts        name, URL, email, owner, author, guideAuthor, launched date
src/config/affiliates.ts  store registry: network, tracking template, ID, enabled (all off now)
src/config/ads.ts         ads (off)
src/content/              pages/, face-shapes/, best-glasses/, style-guides/, guides/,
                          frames/frames.json (18 SAMPLE frames), i18n/{pages,face-shapes,best-glasses}/es/
src/lib/measure/          PD, face shape, frame size maths (pure, unit-tested; formulas in docs/decisions.md §3)
src/lib/vision/           MediaPipe loader, camera, scan session
src/lib/tryon/            placement.ts (pose → 2D matrix), styles.ts (12 drawn styles), render.ts (canvas), assets.ts
src/scripts/tryon/controller.ts  try-on UI
src/lib/seo/              meta, JSON-LD (schema.ts), OG images, routes
src/i18n/                 en.json/es.json UI strings, routes.ts (localized slugs), locales.ts (PUBLISHED_LOCALES)
src/pages/go/             /go/<frame>/ affiliate redirect pages
public/_headers           security, caching, noindex for preview hosts
docs/                     see §7
```

## 4. Rules that must not be broken

1. **Privacy promise.** Camera frames and photos never leave the device. No upload endpoint, no
   analytics parameter with images, exact measurements or typed input.
2. **No fake anything.** No invented reviews, ratings, user counts, experts, studies, awards,
   product listings or prices presented as real. Samples must be badged "Sample listing".
3. **No medical reviewer.** Never claim or imply a medical review. Every health number needs an
   entry in that page's `sources` front-matter.
4. **Estimates, not medical advice.** Show ± ranges, and send strong prescriptions, progressives,
   prism and children to an optician.
5. **Affiliate links:** only through `/go/…` with `rel="sponsored nofollow noopener"` and a
   visible disclosure. Product images only where the program allows them. No coupons/cashback,
   no paid search on brand terms, no email spam.
6. **Front-matter limits** (schema-enforced): title ≤ 60 characters, description ≤ 155.
7. **Translations:** any change to legal or medical text must be made in English *and* Spanish
   (`src/content/i18n/pages/es/`). UI strings need the same keys in en.json and es.json
   (`tests/unit/i18n.test.ts` checks).
8. **Secrets** (feed API tokens, etc.) go in `.env` / `.dev.vars` / Cloudflare variables, never in
   `src/`. Only public affiliate link IDs may live in `src/config/affiliates.ts`.
9. **Do not deploy, sign up for accounts, or push** unless the owner asks. Stop and hand over to
   the owner for passwords, verification codes, CAPTCHAs, legal agreements, tax forms (W-8BEN),
   ID numbers (PAN), bank or PayPal details, and payments.
10. Copy style: plain US English, short sentences, explain terms (docs/content-brief.md).

## 5. Done so far

- **Phase 1–3 (2026-12-04 → 06):** all tools, content, en/es i18n, SEO (JSON-LD, hreflang,
  sitemaps, llms.txt, OG images), consent banner (Consent Mode v2), GA4 wiring (off until
  `PUBLIC_GA_ID`), ads (off), 404 search, error logging, CSP and headers, Workers config,
  Lighthouse 96–100 / 100 / 100 / 100, e2e on Chromium and Edge, DEPLOY.md, launch checklist.
- **2026-12-06, owner details:** Manish Joshi + gyaniexpert@gmail.com everywhere (site.ts,
  privacy, terms, about, contact, disclaimers; en + es). Governing law: India. The reviewer
  feature was removed (config, AuthorBox, GuideAuthorBox, JSON-LD `reviewedBy`/`lastReviewed`),
  and pages state plainly that there is no medical review. Article author in JSON-LD is now a Person.
- **2026-12-06, try-on realism** (`src/lib/tryon/render.ts`): size-aware contact shadow, rim
  lighting and specular edge, lens groove, glass lenses (edge darkening and glare), nose pads
  on metal frames, hinge rivets on acetate, tapered temple arms that fade behind the ear. It is
  still drawn art: real photos need store images (see §6, step 5).
- **2026-12-06, affiliate research:** `docs/affiliates.md`, with verified terms, a priority
  list and an empty applications log.
- **2026-12-06, Amazon/Flipkart check:** neither allows altering product images (so no
  try-on use), prices only via their served links/API, and Flipkart is India-only. Details in
  `docs/affiliates.md`.
- **2026-12-06, launch:** dates set to 2026-12-06, deployed to Cloudflare Workers.
- **2026-12-06, analytics and search engines:** see §6 step 2. The e2e privacy tests now allow
  only small Google Analytics hits (`tests/e2e/privacy.ts`) and still fail on any other upload.
- **2026-12-06, redeploy** (version bfefb974): dark-mode prose fix, natural try-on lighting,
  Amazon Associates text links (tag `fitmyframes-20`, `src/config/amazon.ts`). Redeployed again
  (version 09c9f562) with the Impact `impact-site-verification` tag. **GlassesUSA (Impact)
  application submitted, in review** (Google sign-in manishjoshi182003@gmail.com). Terms and
  log in `docs/affiliates.md`.
- **2026-12-06, Amazon frames:** 12 owner-picked Amazon products as cards on /frames/ (`AMAZON_PRODUCTS` in `src/config/amazon.ts`, `AmazonFrames.astro`): direct `/dp/ASIN?tag=` links, our line drawings, no copied photos or prices (Amazon's ad widget host is gone; Creators API needs 3 sales). Google and Bing both show the homepage indexed; deployed as b497f678.
- **2026-12-08:** ruler card box fits narrow screens, phone tables scroll, `favicon.ico`, new titles/descriptions for average PD, face shape chart and optometrist-PD pages; deployed as 16c59c5f. Search Console is linked to GA4 (Admin → Search Console links). First real data: 91 impressions / 31 pages by Dec 6, ~13 real users Dec 7–8, Ahrefs DR 0.
- **2026-12-12 check:** Google 28 days: 15 clicks, 2.5K impressions, position 29, 94 pages indexed (116 "alternate canonical" are tool URLs with query strings, intended). GA Dec 7–12: 68 real users (28 US), 14 completed scans, 9 try-on users. `scan_completed` and `affiliate_click` starred as key events. **GlassesUSA declined (auto) on 2026-12-07**; EyeBuyDirect (CJ) still pending. Bing: no data yet. Ahrefs DR 0. Deployed as 74e1471f (Amazon cards in the affiliate disclosure, en + es). Portuguese is NOT ready: pt.json is empty and 0 of 28 content files exist; only routes are prepared.
- **2026-12-14 check:** Google 28 days: 18 clicks, 3.53K impressions, position 29.5, 94 indexed. GA Dec 7–14: 121 users, 133 sessions; **chatgpt.com is the top source (69 sessions, 64% engaged)**, then direct 35, Google 17, Bing 5. 34 users completed a scan, 27 started the try-on. Fixed: scan events sent a `source` param, which GA read as the traffic source ("camera", "iris", "photo" rows); renamed to `input_method` and `track()` now renames reserved keys. Not deployed yet.
- **2026-12-25 check:** Google 28 days: 39 clicks, 6.06K impressions, position 35, 94 indexed, no manual action. Impressions peaked Dec 7–13 (500–620/day) then fell to 120–250/day from Dec 16 (Dec 2026 core update ran Dec 2–18; new-site bump ending); biggest losers: average PD 501→66, optometrist-PD 427→7, oval hairstyles/beard pages to 0 (still indexed). Clicks steady 1–5/day. Bing: 8 clicks, 242 impressions, positions 3–10. GA Dec 7–25: 336 sessions, 300 users; chatgpt.com 195 sessions (58%, 68% engaged); 92 users completed a scan, 66 started try-on. affiliate_click 22 (12 users): Amazon 17 (Versace B0047H2DP2 = 8; it shows "Only 1 left in stock"), sample /go/ links 5 (untracked store home pages). All 12 Amazon /dp/ links resolve with tag and correct rel. The Dec 14 GA source fix (30e9798) was deployed on Dec 25 (527d2c06). EyeBuyDirect (CJ): no email yet. Amazon sent a Creator Connections invite (Dec 17).
- **2026-12-25 Amazon Associates (owner screenshots, data to Dec 24):** 33 clicks, 6 items ordered and shipped, 0 returns, ordered revenue $186.03, earnings $6.73 (about 3.6% effective, 18.18% conversion). Dashboard: "two qualifying sales", account review pending (needs 3 qualifying sales in 180 days; site must stay public with affiliate links). Earnings are paid about 60 days after month end, once the balance passes the payment minimum. All 6 items were indirect (bought something other than the linked product within 24 h); per-product and category views show "Other" (Amazon hides low volumes). Sales: Dec 15 four items $53.09, Dec 17 two items $132.94. GA source fix deployed as 527d2c06.
- **2026-12-25, Amazon refresh (deployed a556ba6d):** 9 owner-picked SiteStripe products listed first on /frames/ (Ray-Ban RX7075, RB4165, RB3663; Pro Acme aviator; Versace VE1274 gold and matte, VE2166 and two other sunglasses; new `sunglasses` kind). Removed 5 unclicked cards (SIGVAN multicolour, YMRFW, 2× Kerecsen, Yexiya). 3 Amazon picks now show under fit scan and face shape results (`AmazonAfterScan.astro`, `featured` flag: RX7075, VE1175B, SIGVAN tortoiseshell). Awin sign-up started (step 1); owner to finish email, password, reCAPTCHA, terms, deposit. Re-application text in `docs/affiliates.md`.
- **2026-12-06, repo:** this file, SETUP.md, `scripts/setup.mjs`, a wider `.gitignore`, pushed
  to GitHub.

## 6. Next steps, in order

1. ~~Deploy~~ **Done 2026-12-06** (`npx wrangler deploy`, version 1fe23f1d). https://fitmyframes.com
   serves 200, 404 works, sitemap and robots are live. Still to do (owner, in the Cloudflare
   dashboard): `www` DNS record + www→apex 301 (DEPLOY.md §4; www did not resolve), Search
   Console, Bing/IndexNow (`npm run indexnow`). Redeploy later with `npm run deploy`.
2. ~~GA4, Search Console, Bing~~ **Done 2026-12-06.** GA4 property "FitMyFrames" (id 567593533,
   account 373562632, measurement ID `G-3XNYFV7E2B`, set as `PUBLIC_GA_ID` in the local `.env`;
   **every build that is deployed must have it**). Search Console (URL-prefix property
   https://fitmyframes.com/) and Bing Webmaster are verified by meta tags (`site.verification` in
   `src/config/site.ts`; never remove them), and `sitemap-index.xml` was submitted to both.
   IndexNow was pinged (96 URLs). GA4 custom dimensions `face_shape`, `pd_bucket`, `tool`, `store`, `frame_id`, `page` were registered 2026-12-06. Still to do: star `scan_completed` and `affiliate_click` as key events in Admin → Events once they first appear (GA only lists events it has received). GA loads only on the fitmyframes.com hostname (`Analytics.astro`), so tests and previews send no hits; GA data before 2026-12-06 18:30 IST is mostly test traffic (Mathura, India).
3. **Affiliate applications** (only after the site is live), using Claude in Chrome with the
   owner's Google sign-in. Order: GlassesUSA (Impact) → Zenni (Impact) → EyeBuyDirect (CJ) →
   SmartBuyGlasses (Awin, product feed) → Vint & York (ShareASale/Awin, data feed) → Warby
   Parker (Awin). Later, once there is traffic: Amazon Associates (accessories only; the
   3-sales-in-180-days clock starts at sign-up), Skimlinks, Sovrn. Profile text, promotional
   methods and "new site, no traffic yet" wording are in `docs/affiliates.md`. Log every
   application there. **Ask the owner which Google account to use** (manishjoshi182003@gmail.com
   was authorized for sign-in; the public site email is gyaniexpert@gmail.com).
4. **Approved programs:** fill `src/config/affiliates.ts` (network, `trackingTemplate`,
   `affiliateId`, `enabled: true`, `imageHosts` only if images are allowed). Feed URLs and
   tokens go in `.env`.
5. **`scripts/import-feed.ts` + `npm run frames:import`** (not written yet): import each
   approved feed into `src/content/frames/frames.json` using the schema in `src/content.config.ts`.
   Drop items without lens/bridge/temple; set `try_on` only for clean, front-view, transparent
   images the program allows (prepare per `docs/try-on-assets.md`; same-origin
   `/tryon/<id>.png`). Remove `sample: true` entries. Aim for 200+ frames across sizes. Then update
   `src/content/pages/frames.md` and `affiliate-disclosure.md` (en + es), which still say the
   samples are temporary.
6. **Verify and hand over:** `npm run build && npm test && npm run test:e2e`, check outbound
   links (`rel`, disclosure), give the owner the redeploy command. Do not deploy yourself.
7. Later: the real-face accuracy study for `/how-it-works/`, switching on more languages
   (README "Languages"), a backlinks and Pinterest plan (`docs/launch-checklist.md`).

## 7. Docs index

| File                        | What                                                        |
| --------------------------- | ----------------------------------------------------------- |
| `README.md`                 | Scripts, env vars, languages, ads, GA4 events               |
| `SETUP.md`                  | Setting up on a new machine                                 |
| `docs/DEPLOY.md`            | Cloudflare deploy, domain, redirects, Search Console, IndexNow |
| `docs/launch-checklist.md`  | Launch tasks: day 1, week 1, month 1                        |
| `docs/affiliates.md`        | Program research, priorities, applications log              |
| `docs/frames-feed.md`       | Frame fields, tracking templates, feed import, image rules  |
| `docs/try-on-assets.md`     | Try-on coordinates and product image requirements           |
| `docs/decisions.md`         | Architecture and measurement formulas, with reasons         |
| `docs/content-brief.md`     | Voice, hard rules, front-matter, approved sources           |
| `DESIGN.md`                 | Visual design system                                        |
| `docs/qa-checklist.md`, `docs/seo-audit.md`, `docs/i18n-keywords.md` | QA, SEO, keywords |
| `docs/*.txt`                | Original research and plan (background only)                |

## 8. Gotchas

- `wrangler.toml` is a leftover Pages config. Deploys use `wrangler.jsonc` (Workers). Don't
  "fix" one into the other without reading DEPLOY.md.
- Astro runs one `astro preview` per project. Stop it before `npm run test:e2e`.
- Camera tools need `localhost` or HTTPS.
- `public/wasm/` is generated (postinstall/prebuild). Don't commit it.
- The CSP is a per-page `<meta>` with build hashes. New third-party scripts need CSP changes in
  `astro.config.mjs`.
