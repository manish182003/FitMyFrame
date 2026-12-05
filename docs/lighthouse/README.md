# Lighthouse report – 2026-12-05

Lighthouse 13.7.0, headless Chromium, local `astro preview` of the production build
(no CDN, no HTTP/2 or Brotli – live Cloudflare numbers should be equal or better). Mobile runs use
Lighthouse's default throttling (slow 4G, 4× CPU). Only the home and PD meter HTML reports are committed;
run `npm run build && npm run lighthouse` to regenerate all of them locally.

SEO scores on localhost can differ from production because canonical URLs point to https://fitmyframes.com.

| Page | Form | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Report |
| --- | --- | --: | --: | --: | --: | --: | --: | --: | --- |
| `/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | [html](./home-mobile.html) |
| `/face-shape-detector/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | [html](./face-shape-detector-mobile.html) |
| `/pd-meter/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | [html](./pd-meter-mobile.html) |
| `/face-shapes/oval/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms | [html](./face-shape-oval-mobile.html) |
| `/average-pupillary-distance/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 30 ms | [html](./average-pd-mobile.html) |
| `/glasses-size-calculator/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 10 ms | [html](./size-calculator-mobile.html) |
| `/frames/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.024 | 0 ms | [html](./frames-mobile.html) |
| `/try-on/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | [html](./try-on-mobile.html) |
| `/how-to-read-glasses-prescription/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 60 ms | [html](./rx-reader-mobile.html) |
| `/glasses-to-contacts-calculator/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms | [html](./contacts-calculator-mobile.html) |
| `/best-glasses-for-round-face/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | [html](./best-glasses-round-mobile.html) |
| `/hairstyles-for-oval-face/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 30 ms | [html](./hairstyles-oval-mobile.html) |
| `/guides/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 10 ms | [html](./guides-mobile.html) |
| `/guides/how-to-tell-if-glasses-fit/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 10 ms | [html](./guide-fit-checklist-mobile.html) |
| `/how-it-works/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 20 ms | [html](./how-it-works-mobile.html) |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | [html](./home-desktop.html) |
