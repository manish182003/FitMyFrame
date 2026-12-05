# Frames catalog and affiliate feeds

How frames get onto `/frames/`, how outbound links are built, and how to swap the SAMPLE
entries for real products once affiliate programs approve the site.

## 1. Where the data lives

| File                                 | Purpose                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `src/content/frames/frames.json`     | The catalog. One object per frame. Validated at build time.                  |
| `src/content.config.ts` → `frames`   | Zod schema – the build fails if an entry is invalid.                         |
| `src/config/affiliates.ts`           | Store registry: name, network, tracking template, affiliate ID, `enabled`.   |
| `src/lib/affiliate/links.ts`         | `buildOutboundLink()` – the **only** place an outbound shop URL is built.    |
| `src/pages/go/[store]/[id].astro`    | `/go/<store>/<frame-id>/` redirect page (noindex, disallowed in robots.txt). |
| `astro.config.mjs` → `image.domains` | Allow-list for remote product images.                                        |

## 2. Frame entry format

```json
{
  "id": "ebd-avalon-52-18",
  "name": "Avalon",
  "store": "eyebuydirect",
  "url": "https://www.eyebuydirect.com/eyeglasses/frames/...",
  "affiliate_url": "",
  "price": 39,
  "currency": "USD",
  "lens_width": 52,
  "bridge": 18,
  "temple": 140,
  "total_width": 132,
  "lens_height": 37,
  "shape": "rectangle",
  "material": "acetate",
  "gender": "unisex",
  "image": "",
  "image_alt": "",
  "image_license_note": "",
  "sample": false
}
```

Rules (enforced by the schema unless noted):

- `id`: lowercase letters, digits and dashes; unique. Becomes part of `/go/<store>/<id>/`.
- `store`: must match an `id` in `src/config/affiliates.ts` (not schema-checked – check by hand).
- Measurements in **mm**: lens 30–66, bridge 10–28, temple 110–160, total 100–170 (or `null`),
  lens height 20–65 (or `null`). If `total_width` is `null`, the finder estimates
  `2 × lens + bridge + 10` (±4 mm).
- `shape`: one of `rectangle, square, round, oval, cat-eye, aviator, browline, geometric, wayfarer, rimless`.
  Map store categories onto these (e.g. "clubmaster" → `browline`, "hexagon" → `geometric`).
- `material`: `acetate, metal, titanium, plastic, mixed, tr90`. `gender`: `unisex, women, men, kids`.
- `affiliate_url`: leave empty unless the network gives you a ready-made deep link per product.
  Normally `buildOutboundLink()` builds it from `url` + the store's `trackingTemplate`.
- `sample: true` shows a "Sample listing" badge, a "~" price and "Visit <store>". **Remove every
  sample entry** before (or as) real products go in.

Frames without lens width, bridge and temple length cannot be size-filtered – leave them out.

## 3. Turning on a store

1. Get approved by the program (see `docs/launch-checklist.md` §5). Read its terms: links,
   image use, price display, coupon rules, trademark bidding.
2. In `src/config/affiliates.ts` set, for that store:
   - `network`, `programUrl`
   - `affiliateId` – your publisher/partner ID
   - `trackingTemplate` – the deep-link format from the network's link builder, with
     placeholders `{url}` (encoded product URL), `{rawUrl}`, `{id}` (your ID) and `{subId}`
     (we pass the frame id, for click reporting). Copy the exact format from the network's
     dashboard – do not guess it.
   - `enabled: true`
3. `npm run build`, then open `dist/go/<store>/<id>/index.html` and check the target URL.
4. Click one link in the network's link-test tool, if it has one.

Until a store is enabled, links go to the plain product URL with
`utm_source=fitmyframes&utm_medium=referral&utm_campaign=frames`. Every outbound link keeps
`rel="sponsored nofollow noopener"` and a disclosure nearby either way.

## 4. Importing a product feed (Phase 2)

Most networks (CJ, Impact, Awin, FlexOffers) offer product feeds as CSV/XML/JSON, usually behind
your publisher login. Plan:

1. Download the feed (or use the network's product API with your token – keep tokens in
   `.dev.vars` / CI secrets, never in the repo).
2. Write `scripts/import-feed-<network>.mjs` that maps feed columns onto the entry format above,
   parses measurements from the product title/attributes when there are no dedicated columns
   (e.g. "52-18-140" or "Lens width: 52 mm"), drops products without all three numbers, and
   writes `src/content/frames/frames.json` (or a separate `frames-<store>.json` – add a second
   `file()` collection or switch the loader to `glob` over `src/content/frames/*.json`).
3. Run the build – the schema rejects bad rows with a clear error.
4. Rebuild on a schedule (weekly GitHub Action or Cloudflare Pages deploy hook) so prices stay
   fresh. Show prices as "from $X" if the program forbids exact prices.

## 5. Images

Default: **no product images** – the finder draws a line illustration of the frame shape.
Use store images only when the program's terms allow it:

1. Add the image host to the store's `imageHosts` and to `image.domains` in `astro.config.mjs`.
2. Add the host to `img-src` in the CSP (`astro.config.mjs` → `security.csp.directives`).
3. Fill `image`, `image_alt` (describe the frame, e.g. "Black rectangle acetate glasses, front view")
   and `image_license_note` (which program term allows it).
4. Never hotlink images the program does not provide for affiliates, and never use images from
   stores you are not approved with.

## 6. Ranking rules (do not change without updating /affiliate-disclosure/)

The finder sorts by fit score, then by price. Commission rates must never influence ranking.
If that ever changes, the affiliate disclosure page must say so first.
