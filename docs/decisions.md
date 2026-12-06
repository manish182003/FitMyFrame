# FitMyFrames – Decisions log

Living document. Every non-obvious product, design or engineering decision goes here with the reason.
Dates are absolute (YYYY-MM-DD).

---

## 1. Ten concrete ways we beat the competitors (2026-12-05)

Competitors reviewed (per Research-01, round 2): faceshapedetector.app, lookslab.app face-shape tool,
detect-face-shape.com, pdmeasure.com, nerdyframes.com/pd, zennioptical.com and
warbyparker.com/pd/instructions. Each does one job. We do not copy their design, text or code.

1. **One scan, three answers.** A single camera session on the home page gives face shape, PD
   (single + dual + near) and face width. That makes a saved **Fit Profile**. Every competitor needs a
   separate visit or tool for each of these, and most give only one of them.
2. **Frames in your exact size, from several stores.** The `/frames` finder filters a neutral,
   multi-store catalog by your measured lens width, bridge and total frame width, then by face shape.
   Store tools only show their own catalog, and face-shape tools don't sell or size anything.
3. **We show our working.** The face-shape result lists the measured ratios (length/width,
   forehead/jaw, jaw angle, chin) on a face outline. You get the top shape and the runner-up with
   scores, so you can see _why_, plus a printed method for checking it by hand.
4. **Honest accuracy.** Every measurement has a ± range that comes from the frame-to-frame spread
   _and_ the known natural variation in iris size. We give a confidence level and say plainly when to
   see an optician (progressives, prism, strong Rx). Competitors show one bare number.
5. **Better PD math.** We take the median of 20+ frames with outlier removal, reject frames with
   head yaw/roll/pitch, and correct for **convergence** (your eyes turn inward to look at a camera
   about 40 cm away). We output distance PD, dual (R/L) PD and near PD. There is an optional
   bank-card calibration, and an adult/child mode.
6. **Private by architecture, not by promise.** All processing runs on your device. The model and
   WASM are served from our own domain, not a third-party CDN, and no image or frame is ever
   uploaded or stored. There are no ads or heavy scripts on camera pages. The privacy policy says the
   same thing in plain English.
7. **Works without a camera.** There are fallbacks that don't need a camera: photo upload (processed
   locally), a printable true-size PD ruler with a print-scale check line, an on-screen ruler after
   card calibration, a mirror method, and a "numbers on your glasses arm" (52-18-140) calculator.
8. **Guide pages that are better than listicles.** Each face-shape page gives a direct answer,
   measurable ratios, an original SVG diagram, a "vs similar shapes" comparison, frames to choose and
   avoid, and hair/beard/makeup/earring tips. There's an FAQ and a sources list. Every health number
   is cited (AAO, Cleveland Clinic, peer-reviewed papers). There are no fake reviews, user counts or
   stock celebrity photos.
9. **Useful outputs.** You can copy, print or save the Fit Profile (it's kept in localStorage on
   your device only), and it travels with you across our tools. There's an embeddable, printable
   face-shape chart with a credit link, and a sourced average-PD data page that people can cite.
10. **Fast, accessible and calm.** Static Astro pages, self-hosted fonts and almost no JS on content
    pages; the camera model loads only after you press Start. WCAG 2.2 AA: keyboard flow, labels,
    reduced motion, dark mode and contrast-checked tokens. A clear step indicator
    (Prepare → Scan → Results) with live coaching (light, distance, head straight, glasses off).

---

## 2. Architecture decisions

| Decision         | Choice                                                                                                                                                                      | Why                                                                                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework        | Astro 7, `output: 'static'`                                                                                                                                                 | Static HTML is the fastest and cheapest option; islands only where needed.                                                                                                          |
| Islands          | Vanilla TS in Astro `<script>` modules (no Preact)                                                                                                                          | Tools are DOM-driven state machines; a framework would add ~10 KB for no gain.                                                                                                      |
| Styling          | Tailwind v4 via `@tailwindcss/vite`, tokens in `@theme` (`src/styles/global.css`)                                                                                           | Matches the brief and DESIGN.md.                                                                                                                                                    |
| Fonts            | Geist + Geist Mono from `@fontsource/*`, self-hosted through the Astro Fonts API (`fontProviders.local()`) with preload                                                     | No third-party font CDN; works offline at build.                                                                                                                                    |
| Face model       | `@mediapipe/tasks-vision` FaceLandmarker, float16 model in `public/models`, WASM copied to `public/wasm` by `scripts/copy-mediapipe.mjs` (runs on `postinstall`/`prebuild`) | Served from our own domain, as the brief requires. Lazy `import()` only after the user presses Start.                                                                               |
| Trailing slash   | `trailingSlash: 'always'` + `build.format: 'directory'`                                                                                                                     | Cloudflare Pages serves `/page/` for `page/index.html` and redirects `/page` to it, so canonicals use the trailing slash. Set once in `astro.config.mjs` and `src/lib/seo/meta.ts`. |
| HTML whitespace  | `compressHTML: true`                                                                                                                                                        | Astro 7 defaults to `'jsx'` whitespace handling, which strips spaces between inline elements in prose.                                                                              |
| Content          | Content collections: `faceShapes` (Markdown), `pages` (Markdown copy for every tool/static page), `frames` (JSON via `file()` loader)                                       | Editable without touching code; zod validates titles <60 chars and descriptions <155 chars.                                                                                         |
| i18n             | `src/i18n/` string tables + `localizePath()`; Astro `i18n` config with `en` only                                                                                            | Phase 3 adds `es, pt, de, fr, ja` without refactoring. Content entries carry `lang`.                                                                                                |
| Outbound links   | Every shop link goes through `buildOutboundLink()` and the `/go/[store]/[id]/` redirect pages (noindex, disallowed in robots)                                               | Affiliate IDs can change in one place (`src/config/affiliates.ts`).                                                                                                                 |
| Try-on (Phase 2) | `CameraView` exposes an overlay canvas and the landmark stream (`ScanSession.onFrame`)                                                                                      | A `TryOn` tool can draw frame SVGs scaled with `mmPerPx` without changing the scan code.                                                                                            |
| Analytics        | GA4 only when `PUBLIC_GA_ID` is set; Consent Mode v2 defaults; gtag loads after `load`+idle                                                                                 | Keeps tool pages light. No images or measurements beyond coarse buckets are ever sent.                                                                                              |

### Design-token deviations from DESIGN.md (accessibility)

- DESIGN.md `mute` (#8f8f8f) on canvas #fafafa is about 3.2:1, which fails WCAG AA for text. We use **#6b6b6b** (about 5.3:1) for
  text-mute. #8f8f8f stays only for decorative strokes.
- DESIGN.md `link` (#0070f3) on #fafafa is about 4.36:1, which fails AA for body-size text. Text links use `link-deep` **#0761d1**
  (about 5.5:1). #0070f3 is used for focus rings and non-text accents.
- DESIGN.md line 60 has stray text inside `label-sm.fontWeight`. We read it as `500`.
- The Vercel/Geist _language_ is adapted, not copied. We use none of Vercel's brand, logo, illustrations or copy.
  The hero gradient is our own composition.

---

## 3. Measurement logic (src/lib/measure) – formulas

All modules are pure functions with unit tests in `tests/unit`.

### 3.1 Landmarks used (MediaPipe Face Landmarker, 478 points)

| Feature                              | Indices                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------- |
| Iris centres                         | 468 (subject's right), 473 (subject's left)                               |
| Iris edge points                     | 469/471 + 470/472 (right), 474/476 + 475/477 (left)                       |
| Nose bridge (for dual PD)            | 168                                                                       |
| Face top (forehead, mesh top) / chin | 10 / 152                                                                  |
| Forehead width                       | 54 ↔ 284                                                                  |
| Cheekbone (face) width               | 234 ↔ 454                                                                 |
| Jaw width (near gonion)              | 172 ↔ 397                                                                 |
| Chin width                           | 176 ↔ 400                                                                 |
| Jaw angle                            | at 172: rays to 132 (ramus) and 149 (mandible), mirrored with 397→361/378 |
| Inner eye corners                    | 133 ↔ 362                                                                 |

The mesh top (10) sits below the real hairline, so "face length" is a _mesh_ length. Shape prototypes
are defined in mesh units, so this is consistent. Don't compare these numbers with hand measurements
that start at the hairline.

### 3.2 PD (`pd.ts`, `convergence.ts`, `cardCalibration.ts`)

1. **Scale.** `mmPerPx = irisMm / irisDiameterPx`, where `irisMm = 11.7` by default. The mean horizontal visible
   iris diameter (white-to-white) is 11.77 mm in men and 11.64 mm in women (Rüfer et al., _Cornea_ 2005;
   pooled ≈ 11.71 ± 0.42 mm). `irisDiameterPx` is the mean of both eyes and both axes.
   **Card mode:** the user marks the card's edges on a still frame, so `mmPerPx_card = 85.60 / cardWidthPx`
   (ISO/IEC 7810 ID-1). The card sits about 12 mm in front of the eye plane, so
   `mmPerPx_eye = mmPerPx_card × (D + 12) / D`. Card mode then sets a _personal_ `irisMm` that all later
   frames use.
2. **Frame filter.** Reject a frame if |yaw| > 8°, |pitch| > 12° or |roll| > 10° (from the facial transformation
   matrix, or from landmarks as a fallback). Also reject it if the left/right iris diameters differ by more than 12% (blink or
   occlusion), or if there is no face.
3. **Camera distance.** `D = f_px × irisMm / irisPx`, with `f_px = (W/2) / tan(HFOV/2)` and HFOV = 60°
   by default (typical webcam/phone front camera). Any error in D only changes the small
   convergence term.
4. **Convergence correction.** Each eye rotates by `θ = atan((PD/2) / (D + 13.5))` about its centre of
   rotation (≈13.5 mm behind the cornea). The entrance pupil sits `r ≈ 10.5 mm` in front of that
   centre, so `PD_measured = PD_far − 2·r·sin θ`. We solve for `PD_far` by fixed-point iteration (4 steps).
   At 40 cm this adds about 1.5 mm.
5. **Dual PD.** Each pupil's distance to landmark 168 is projected on the inter-pupil line, then
   both values are scaled so that R + L = PD_far.
6. **Near PD** (at the spectacle plane, working distance `d`, default 400 mm):
   `nearPD = PD_far × d / (d + 25.5)` (12 mm vertex + 13.5 mm to centre of rotation). At 40 cm this is
   about 3.8 mm less than the distance PD.
7. **Aggregation.** Take the median of all accepted frames. Drop outliers where `|x − median| > max(0.6 mm, 3 × 1.4826 × MAD)`.
   Require ≥ 20 accepted frames for "high" confidence (minimum 10 to return a result).
8. **± range** = `1.96 × SE_stat` combined in quadrature with the scale uncertainty
   (iris: 3.6% of PD, which is 0.42/11.7; card: 1.0%). Rounded up to 0.5 mm, minimum ±1.0 mm.
   With iris scale, the range is usually ±2.5 mm. That's honest, and it's why we offer card mode.
9. **Child mode** widens the plausibility window to 40–65 mm (adult 50–76 mm), recommends card mode
   and shows an extra "children should be measured by an eye-care professional" note.

### 3.3 Face shape (`faceShape.ts`)

Measurements (scale-free, roll-corrected): `LR = length / cheekWidth`, `F = foreheadWidth / cheekWidth`,
`J = jawWidth / cheekWidth`, `C = chinWidth / jawWidth`, `A = jawAngle (deg)`.

Each shape is a prototype vector. Score = `exp(−½ Σ wᵢ((mᵢ − pᵢ)/sᵢ)²)`, and the scores are normalised to 100%.

| Shape    | LR   | F    | J    | C    | A   | Rule in words                                                   |
| -------- | ---- | ---- | ---- | ---- | --- | --------------------------------------------------------------- |
| Oval     | 1.30 | 0.80 | 0.74 | 0.46 | 132 | Longer than wide, jaw a little narrower than forehead, soft jaw |
| Round    | 1.12 | 0.80 | 0.80 | 0.50 | 141 | Length ≈ width, soft wide jaw                                   |
| Square   | 1.12 | 0.86 | 0.87 | 0.56 | 120 | Length ≈ width, forehead ≈ jaw, angular jaw                     |
| Oblong   | 1.46 | 0.84 | 0.82 | 0.50 | 126 | Clearly long, sides near-parallel                               |
| Heart    | 1.24 | 0.90 | 0.68 | 0.38 | 135 | Wide forehead, narrow jaw, pointed chin                         |
| Diamond  | 1.30 | 0.72 | 0.68 | 0.40 | 132 | Cheekbones widest, forehead and jaw both narrow                 |
| Triangle | 1.22 | 0.72 | 0.88 | 0.52 | 124 | Jaw wider than forehead                                         |

Spread `s` = LR 0.08, F 0.05, J 0.05, C 0.07, A 8°. Weights `w` = LR 1.2, F 1, J 1, C 0.6, A 0.8.
**These prototype values are first-pass heuristics** built from the shape definitions. They have
_not_ been calibrated on a labelled face dataset. Next step: collect opt-in, anonymous ratio vectors
(never images) with a self-reported shape, then refit. Tests use synthetic landmark sets built from
each prototype, which checks the geometry pipeline and classifier logic, not real-world accuracy.

### 3.4 Frame size (`frameSize.ts`)

Frame measurements follow the ISO 8624 boxing system: lens width (A), bridge (DBL), temple length.

- **Face width** = cheekbone width (234↔454) × mmPerPx.
- **Target total frame width** = faceWidth − 3 mm, with a range of ±4 mm. Frames should be about as wide as the face at the
  temples, and the mesh edge points sit slightly outside the temples.
- **Size class** (our convention, shown to users as such): S ≤ 129 mm, M 130–139 mm, L ≥ 140 mm total width.
- **Bridge** centre = clamp(round(0.58 × innerCanthalDistance), 14, 22). If that's unknown, use 18. Range ±2.
- **Lens width** centre = (targetTotal − 2×5 mm endpieces − bridge) / 2, range ±2.
  Constraint: lens + bridge (the "frame PD") must be ≥ PD + 2 mm, so the eyes don't sit outside the optical centres
  by a lot. If it isn't, we raise the lens width.
- **Temple** = 135 (faceWidth < 128), 140 (128–144), 145 (≥ 145); range ±5.
- **From the numbers on an arm (52-18-140):** estimated total width = 2A + DBL + 10 (±4). Frame PD = A + DBL,
  and decentration per eye = (A + DBL − PD)/2.

---

## 4. Content & compliance decisions

- No invented reviews, testimonials, counts, awards or experts. (Update 2026-12-06: the reviewer feature was removed; the owner has no medical reviewer.) The medical reviewer was a visible placeholder
  (`src/config/site.ts → reviewer`) that the owner fills in. While it's empty, the UI shows
  "Medical review: pending".
- Frames catalog entries are marked `sample: true` and shown with a "Sample listing" badge until real
  affiliate feeds replace them (see `docs/frames-feed.md`).
- Children's PD table: Bhalla et al. 2022 (Indian J Med Res) – one population, IPD _derived_ from
  canthal distances. The page says so.
- Adult PD: Cleveland Clinic (≈63 mm, 50–70 mm), and the 2012 US Army anthropometric survey (ANSUR II,
  via Wikipedia) for sex-specific means.

## 5. Phase 2 decisions (2026-12-05)

| Area                   | Decision                                                                                                                                                                                                                                           | Why                                                                                                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Virtual try-on         | Frames drawn as millimeter-based vector art on a canvas over the live video; scale from saved PD when available, else iris; head pose from landmarks; 1€ filter smoothing; far temple hidden on yaw; falls back to photo mode when frames are slow | Real size is the point of the tool; no 3D assets or server needed; works on low-end phones.                                                                                                                   |
| Try-on snapshot        | `canvas.toBlob()` → object URL for download, revoked on delete/new snapshot/pagehide                                                                                                                                                               | Nothing is uploaded or kept; the e2e test asserts no non-GET request.                                                                                                                                         |
| Prescription reader    | Pure parser in `src/lib/rx/prescription.ts` (plano/PL/DS, Unicode minus, comma decimals, axis 0→180); checks are format checks, not clinical advice; any ADD, prism, ≥4 D meridian or ≥2 D anisometropia → "see an optician"                       | The tool must not pretend to validate a prescription.                                                                                                                                                         |
| Contacts calculator    | `Fc = F / (1 − 0.012 F)` per principal meridian, only when \|F\| > 4 D, rounded to 0.25 D with halves away from zero; toric note when \|CYL\| ≥ 0.75                                                                                               | Standard optics; matches published tables. The page states that contacts need a fitting and their own prescription.                                                                                           |
| Guides                 | Content collection `guides` with categories, related paths (validated at build), optional top-level permalink; `/guides/` paginated at 9; category hubs; RSS                                                                                       | One template for 14 articles; old PD article URLs stay at the top level.                                                                                                                                      |
| Hair/beard pages       | One template + `style-guides` collection; original parametric line art (`src/lib/art/hairArt.ts`) drawn on the detector's face outlines                                                                                                            | No stock photos or celebrity images; consistent with the face shape art.                                                                                                                                      |
| Pinterest pins         | 1000×1500 PNGs rendered at build with satori + resvg (`/pins/*.png`); colors use `rgba()` because resvg does not parse CSS4 `rgb(r g b / a)`                                                                                                       | Shareable assets without an image pipeline.                                                                                                                                                                   |
| Embeds                 | `/embed/pd-meter/` uses a minimal layout: no analytics, no consent banner, noindex, `<base target="_blank">`, credit link; `_headers` removes X-Frame-Options and sets `frame-ancestors *` only for that path                                      | Lets other sites embed the tool without tracking their visitors or weakening framing protection elsewhere.                                                                                                    |
| Share my result        | Web Share API, clipboard fallback; text has face shape and frame size only, never PD                                                                                                                                                               | PD is a health measurement; users decide what to share.                                                                                                                                                       |
| Print Fit Profile      | `print:` utilities plus `body[data-print-profile]` visibility rules; date and disclaimer on the printout                                                                                                                                           | One-click card for an optician visit without a PDF library.                                                                                                                                                   |
| Methodology            | `/how-it-works/` lists methods, the error model and exactly which tests ran; the real-face study is "testing in progress"                                                                                                                          | Trust without invented accuracy numbers.                                                                                                                                                                      |
| Nav                    | Header adds Try-on; Guides menu adds all guides, the prescription tools and How it works; the CTA hides between 1024 and 1279 px so the nav fits                                                                                                   | Phase 2 pages need first-level links; no wrapping at laptop widths.                                                                                                                                           |
| Dual PD split          | Midline = midpoint of the inner eye corners (133/362), not the nose-bridge landmark 168                                                                                                                                                            | Measured live: the bridge point moves ~1% of PD per degree of head turn (±5 mm within the 8° pose limit); the eye corners move under 0.2% per degree. MediaPipe's iris depth is too flat for a 3D correction. |
| Face shape percentages | Scores use a temperature of 4 on the Gaussian distances                                                                                                                                                                                            | Borderline faces showed 97/2; percentages now reflect real overlap between shapes. Ranking is unchanged.                                                                                                      |
| Try-on pose            | 3D head axes from landmark depth; frame hidden beyond ~43° turn or ~32° nod                                                                                                                                                                        | Verified on a real face: frame stays on the eyes when turning, tilting and nodding.                                                                                                                           |

## 6. Phase 3 decisions (2026-12-06)

| Topic                | Decision                                                                                                                                                        | Why                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Languages shipped    | English + Spanish published; pt-BR, de, fr, ja have slugs and route ids but are off (`PUBLISHED_LOCALES`)                                                       | Owner asked to ship one extra language now to save effort; the rest can be switched on per language without code changes. |
| i18n structure       | Astro i18n (`prefixDefaultLocale: false`), typed JSON dictionaries, per-language content collections, shared views; one catch-all route for translated pages    | One template per page type, so a fix lands in every language.                                                             |
| Slugs                | Localized ASCII slugs per language (`/es/medir-distancia-pupilar/`)                                                                                             | Native keywords in URLs; ASCII avoids encoding problems in shares and logs.                                               |
| English-only content | Guides and hairstyle/beard pages; marked "(English)" with `hreflang="en"` in other languages                                                                    | Brief: translate tools, face shapes, best-glasses and legal pages only.                                                   |
| Legal translations   | Same meaning; Spanish legal pages state the English version prevails                                                                                            | Avoids two diverging legal texts before a professional review.                                                            |
| Hosting              | Cloudflare Workers static assets (`wrangler.jsonc`), not Pages                                                                                                  | Cloudflare's recommended path; no `*.workers.dev`/preview hosts; free static requests. See docs/DEPLOY.md.                |
| CSP                  | Full CSP stays a per-page `<meta>` (hashes from Astro); `_headers` adds `frame-ancestors`, `object-src`, `base-uri`, `form-action`, `upgrade-insecure-requests` | A meta CSP cannot carry frame-ancestors; static headers cannot carry per-build hashes.                                    |
| Ads                  | Built and off: AdSlot only on article layouts, reserved height, loads after `ad_storage` consent; ads.txt generated empty                                       | Brief: ads-ready but disabled; never near camera tools.                                                                   |
| Consent storage      | `fmf.consent` = `{"analytics","ads"}`; legacy string still read                                                                                                 | Separate analytics and ad choices (Consent Mode v2).                                                                      |
| 404                  | Static page with client-side search over all titles in the visitor's language                                                                                   | Works on a static host with no search service and no third-party script.                                                  |
| Error logging        | Console by default; optional endpoint; reports scrubbed of queries, measurements, emails and data/blob URLs                                                     | Useful diagnostics without personal data.                                                                                 |
| Sitemaps             | One sitemap per language in `sitemap-index.xml`, each URL with hreflang alternates + x-default                                                                  | Brief; easier per-language coverage checks in Search Console.                                                             |
