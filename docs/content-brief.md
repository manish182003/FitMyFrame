# Content brief

For anyone writing or editing copy on fitmyframes.com (people or AI). Read this before adding a
page or changing an existing one. Copy lives in `src/content/pages/*.md` (tool, data, legal pages)
and `src/content/face-shapes/*.mdx` (face shape guides).

## 1. Audience and voice

- **Reader:** an adult in the US buying glasses online, often on a phone, often unsure what PD or
  "52-18-140" means. Not an optician.
- **Voice:** plain US English, friendly, direct. Short sentences. Second person ("your PD").
  Explain every term the first time (PD, bridge, temple, dioptre).
- **Spelling:** US English ("color", "center", "millimeter", "analyze").
- **Units:** millimeters first ("63 mm"), with inches only for room distances ("3 m (10 ft)").

## 2. Hard rules (non-negotiable)

1. **Privacy promise.** Never imply that images are uploaded, stored or reviewed. Camera tools
   run in the browser; say so where relevant.
2. **No fake content.** No invented reviews, testimonials, ratings, user counts, awards, studies,
   "as seen in" logos, quotes or expert names. No "doctors recommend". No "#1".
3. **Every health number has a source** in the page's `sources` front-matter (rendered as the
   "Sources" list). Approved sources so far are listed in §5. Add new ones only after reading
   them; record what you checked in `docs/decisions.md`.
4. **Estimates, not medical advice.** Tools show ± ranges. Any page about PD or prescriptions
   tells readers with strong prescriptions (≈ ±4.00 D or more), progressives/bifocals, prism, or
   children to see an optician/optometrist.
5. **Affiliate honesty.** Store links only via `/go/…` with `rel="sponsored nofollow noopener"`
   and a disclosure nearby. Never claim we tested a frame we have not tested.
6. **Medical reviewer** stays a placeholder until a real, consenting, licensed person reviews the
   page. Configure in `src/config/site.ts` → `reviewer`; never type a name into copy.
7. **Face shape is styling, not science.** Say "styling guides suggest", not "research shows".
   Do not quote face shape prevalence figures – we have no reliable source.

## 3. Page anatomy (front-matter)

| Field                   | Rule                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `title`                 | ≤ 60 characters (schema-enforced). Main keyword first.                                                  |
| `description`           | ≤ 155 characters (schema-enforced). Benefit + privacy/free hook.                                        |
| `h1`                    | One per page, rendered by the layout. Do not add `#` headings in the body.                              |
| `answer`                | 1–3 sentences that fully answer the query (shown first; used by AI answer engines).                     |
| `faq`                   | 3–7 real questions (People Also Ask style). Answers 30–80 words, self-contained. Emits FAQPage JSON-LD. |
| `sources`               | Every source cited in body, answer or FAQ. Title, URL, publisher, optional note.                        |
| `howto`                 | Only for genuine step-by-step tasks (PD meter, PD ruler). Emits HowTo JSON-LD.                          |
| `published` / `updated` | ISO dates. Change `updated` on any factual edit.                                                        |
| `category` (guides)     | One of `pd-prescription`, `frame-fit`, `face-shape`, `buying-online`. Drives breadcrumbs and hubs.      |
| `summary` (guides)      | One sentence for the guide card.                                                                        |
| `related` (guides)      | Site paths of related pages; the build fails if one does not exist.                                     |
| `permalink` (guides)    | Optional top-level URL (e.g. `/dual-pd-vs-single-pd/`) instead of `/guides/<slug>/`.                    |

Body: start with `##` headings. Link to 3+ related pages with descriptive anchors. Tables for
comparisons. Keep paragraphs to 2–4 sentences.

## 4. Page targets

| Page                                                                     | Main keyword                               | Intent                     | Length (body + FAQ) |
| ------------------------------------------------------------------------ | ------------------------------------------ | -------------------------- | ------------------- |
| `/`                                                                      | glasses fit scan                           | Tool + explain             | 1,000–1,200 body    |
| `/face-shape-detector/`                                                  | face shape detector                        | Tool                       | 1,200–1,500         |
| `/face-shapes/<shape>/` ×7                                               | <shape> face shape                         | Guide                      | 1,500–2,000         |
| `/face-shape-chart/`                                                     | face shape chart                           | Reference / linkable asset | 600–900             |
| `/pd-meter/`                                                             | pd meter / measure pd online               | Tool                       | ~1,200              |
| `/pd-ruler/`                                                             | printable pd ruler                         | Tool                       | 800–1,000           |
| `/average-pupillary-distance/`                                           | average pupillary distance                 | Data                       | 800–1,000 + tables  |
| `/glasses-size-calculator/`                                              | glasses size calculator                    | Tool                       | 1,000–1,200         |
| `/frames/`                                                               | glasses in my size                         | Commercial                 | 500–800             |
| `/try-on/`                                                               | virtual glasses try on                     | Tool                       | ~1,000              |
| `/best-glasses-for-<shape>-face/` ×7                                     | best glasses for <shape> face              | Commercial guide           | 1,200–1,600         |
| `/hairstyles-for-<shape>-face/` ×7, `/beard-styles-for-<shape>-face/` ×7 | hairstyles / beard styles for <shape> face | Guide                      | 1,000–1,200         |
| `/how-to-read-glasses-prescription/`                                     | how to read glasses prescription           | Tool + explain             | ~1,200              |
| `/glasses-to-contacts-calculator/`                                       | glasses to contacts conversion             | Tool + explain             | ~1,000              |
| `/guides/…` (14 articles)                                                | one long-tail query each                   | Informational              | 1,200–1,600         |
| `/how-it-works/`                                                         | how FitMyFrames works                      | Trust / methodology        | ~1,200              |

Face shape guide structure (keep the order): direct answer → how to tell (+ the SVG diagram,
rendered by the template) → vs similar shapes (table) → best frames (`<FrameStyleList shape="…" />`,
which contains the affiliate block) → frames to avoid → sunglasses/colours → hairstyles →
beard / makeup / earrings → shopping checklist → measurement note → CTA (template) → FAQ.

## 5. Approved sources

| Fact                                                                                         | Source                                                                            |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Adult PD ≈ 63 mm, range 50–70 mm; specialist for progressives/bifocals/trifocals, strabismus | Cleveland Clinic – my.clevelandclinic.org/health/articles/pupillary-distance      |
| Adult PD by sex (mean, SD, percentiles, n)                                                   | ANSUR II 2012 via Wikipedia "Pupillary distance"                                  |
| Children's PD by age (indicative, Indian children, derived from canthal distances)           | Bhalla et al. 2022, PMC9707680                                                    |
| Iris diameter ≈ 11.7 mm (±0.4)                                                               | Rüfer et al. 2005, Cornea, PubMed 15778595                                        |
| Card size 85.60 × 53.98 mm                                                                   | ISO/IEC 7810                                                                      |
| Frame boxing system, lens/bridge/temple vocabulary                                           | ISO 8624:2020                                                                     |
| Typical lens 40–60, bridge 14–24, temple 120–150 mm                                          | All About Vision, "How do I measure my glasses?"                                  |
| Face shape styling ("opposites attract")                                                     | All About Vision face shape guides                                                |
| Face landmarks (478 points)                                                                  | Google AI Edge – MediaPipe Face Landmarker guide                                  |
| Affiliate disclosure                                                                         | FTC Endorsement Guides FAQ                                                        |
| Vertex distance formula Fc = F / (1 − dF), 12 mm                                             | Wikipedia "Vertex distance" (worked values recomputed in `tests/unit/rx.test.ts`) |
| Prism from decentration (Prentice's rule)                                                    | Wikipedia "Prism correction"                                                      |
| Prescription rights, PD not required federally, 2024 confirmation rule                       | FTC consumer guidance + Federal Register 2024-15620                               |
| Contact lens prescription release and contents                                               | FTC Contact Lens Rule guidance                                                    |
| Blue-light-filtering lenses: no clear benefit for eye strain                                 | Cochrane review CD013244 (2023)                                                   |
| Try-on smoothing                                                                             | Casiez et al., 1€ filter                                                          |

AAO pages returned HTTP 403 to automated checks in December 2026; prefer sources that can be verified.

## 6. Internal linking map

- Every tool page → the other tools + `/frames/`.
- Every face shape page → detector, its two `similar` shapes, chart, `/frames/?shape=<shape>`.
- PD pages ↔ each other (`/pd-meter/`, `/pd-ruler/`, `/average-pupillary-distance/`).
- Legal pages are linked from the footer; link `/medical-disclaimer/` from any accuracy claim.
- Face shape page → its best-glasses, hairstyles and beard-styles pages (and each of those back to the shape page,
  the detector and each other).
- Best-glasses pages → try-on with `?style=&shape=`, `/frames/?shape=`.
- Every guide → 4–6 `related` pages; PD guides ↔ PD tools; prescription guides ↔ the two prescription tools.
- Any accuracy claim → `/how-it-works/`.

## 6a. Guide author and reviewer

`site.guideAuthor` and `site.reviewer` in `src/config/site.ts` are empty placeholders. Until a real, consenting
person is added, guides are credited to the FitMyFrames Editorial Team and show "Medical review: pending".
Never invent a name, credential or quote.

## 6b. Test reporting

`/how-it-works/` reports only tests that have actually run. Synthetic and fake-camera tests are described as
such; the real-face accuracy study is "testing in progress" until it is done. Never publish an accuracy figure
that did not come from a real measurement study.

## 7. Before publishing a change

- `npm run build` (schema checks title/description length; `astro check` types).
- Read the page on a phone-width window. One H1, answer visible without scrolling.
- Every number in the copy appears in a listed source (or is our own tool's documented formula).
- Update `updated:`.
