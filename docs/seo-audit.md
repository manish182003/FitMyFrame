# SEO / GEO audit – 2026-12-06

Audit of the production build (`dist/`, 117 HTML files) with `npm run seo:audit`
(`scripts/seo-audit.mjs`, raw data in `docs/seo-audit-data.json`), plus `scripts/check-sources.mjs`
and the Playwright suite. Re-run both after any content change.

## Result

| Check                           | Result                                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Indexable pages                 | 96 (English 68, Spanish 28) + 21 noindex (404, 500, embed widget, pins, OG helpers)                                                                                             |
| Sitemaps                        | `sitemap-index.xml` → `sitemap-en-0.xml`, `sitemap-es-0.xml`; 96 URLs = every indexable page, no noindex page listed                                                            |
| Non-200 pages                   | None. Every internal link resolves to a built file; unknown URLs get `404.html` with status 404 (Workers `not_found_handling`)                                                  |
| Broken internal links           | 0                                                                                                                                                                               |
| Redirect chains                 | 0 – every internal link already ends in `/`, so no `/page` → `/page/` hop; www → apex is a single 301 (DEPLOY.md §4)                                                            |
| Orphan pages                    | 0                                                                                                                                                                               |
| Duplicate titles / descriptions | 0 / 0 (titles ≤ 60, descriptions ≤ 155 enforced by the content schema)                                                                                                          |
| H1                              | Exactly one on every indexable page                                                                                                                                             |
| Canonical                       | Present on every indexable page and equal to its own `https://fitmyframes.com/…/` URL                                                                                           |
| `<img>` without `alt`           | 0                                                                                                                                                                               |
| `html lang` / `og:locale`       | `en` / `en_US` and `es` / `es_ES` on every page, with `og:locale:alternate`                                                                                                     |
| hreflang                        | Every translated pair links both ways, includes itself and `x-default` (English); English-only pages carry no hreflang set                                                      |
| JSON-LD                         | Every block parses; every node has `@type`; `inLanguage` matches the page language (WebSite lists all published languages)                                                      |
| Outbound links                  | Affiliate links go through `/go/` with `rel="sponsored nofollow noopener"`; every `target="_blank"` link has `noopener`                                                         |
| Sources                         | 31 cited URLs, all 200 (two iso.org pages block automated requests and were opened manually)                                                                                    |
| robots.txt                      | Allows all crawlers including GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended; disallows `/go/`; points to `sitemap-index.xml` |
| llms.txt                        | `/llms.txt` (English index, links the other files), `/es/llms.txt` (Spanish pages), `/llms-full.txt` (full English text of every indexable page with its sources, ~350 KB)      |

## Internal links

Every indexable page has **at least 3 pages linking to it and links to at least 3 pages**
(minimum out-links: 28, counting header and footer). The only page below 3 in-links is
`/guides/2/` (pagination, reached from page 1 and the category pages by design – exempt).

Counting **in-content links only** (header/footer excluded), these pages have fewer than 3 links
pointing at them. All are legal or utility pages reached from the footer on every page, so this
is expected:

| Page                                              | In-content links in | Why it is fine                               |
| ------------------------------------------------- | ------------------- | -------------------------------------------- |
| `/terms/`, `/es/terminos/`                        | 0                   | Footer on every page                         |
| `/embed/`                                         | 0                   | Footer and the chart/PD pages' embed buttons |
| `/cookie-settings/`, `/es/configuracion-cookies/` | 1                   | Footer + consent banner "Choose" link        |
| `/how-it-works/`                                  | 2                   | Header Guides menu + footer                  |

Fixes made during the audit:

- Spanish best-glasses pages had only 2 in-links; each now links to the other six and the matching
  face-shape page links to it.
- `/es/…` content links are rewritten to Spanish slugs at generation time, so no Spanish page
  links into English except English-only guides (marked "(English)").

## Answer-first and structure (GEO)

- Every tool, data, face-shape, best-glasses and legal page renders its `answer` front-matter as
  the first paragraph under the H1: the question in the title is answered in the first one or
  two sentences.
- Every indexable page has a table or a list in its main content (the audit warns when one is
  missing; none are).
- FAQ blocks render as visible Q&A and as `FAQPage` JSON-LD; HowTo steps on the PD meter and PD
  ruler render as `HowTo`.
- Each health number has its source on the same page (Cleveland Clinic, ANSUR II, Rüfer 2005,
  ISO/IEC 7810, ISO 8624, AAO).

## Known limitations

- `/face-shape-chart.svg` (the downloadable chart) has English labels in every language; the
  on-page chart is localized.
- Source titles stay in their original language on Spanish pages (they are citations).
- Portuguese, German, French and Japanese are not published yet; their slugs exist in
  `src/i18n/routes.ts` only.
- The audit is static. Live checks after deploy (status codes through Cloudflare, headers, the www
  redirect) are in `docs/DEPLOY.md` §10.
