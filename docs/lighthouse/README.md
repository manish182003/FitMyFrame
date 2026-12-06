# Lighthouse report – 2026-12-06

Lighthouse 13.7.0, headless Chromium, local `astro preview` of the production build
(no CDN, no HTTP/2 or Brotli – live Cloudflare numbers should be equal or better). Mobile runs use
Lighthouse's default throttling (slow 4G, 4× CPU); desktop runs use the desktop preset. Full HTML/JSON
reports are written to `docs/lighthouse/reports/` (git-ignored); run `npm run build && npm run lighthouse` to regenerate.
Targets: performance ≥ 95, accessibility ≥ 95, best practices 100, SEO 100.

SEO scores on localhost can differ from production because canonical URLs point to https://fitmyframes.com.

| Page | Form | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Report |
| --- | --- | --: | --: | --: | --: | --: | --: | --: | --- |
| `/` | mobile | 100 | 100 | 100 | 100 | 1.0 s | 0 | 0 ms | home-en-mobile |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | home-en-desktop |
| `/es/` | mobile | 100 | 100 | 100 | 100 | 1.0 s | 0 | 0 ms | home-es-mobile |
| `/es/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | home-es-desktop |
| `/face-shape-detector/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms | face-shape-detector-en-mobile |
| `/face-shape-detector/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | face-shape-detector-en-desktop |
| `/es/detector-forma-de-cara/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | face-shape-detector-es-mobile |
| `/es/detector-forma-de-cara/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | face-shape-detector-es-desktop |
| `/pd-meter/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | pd-meter-en-mobile |
| `/pd-meter/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | pd-meter-en-desktop |
| `/es/medir-distancia-pupilar/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms | pd-meter-es-mobile |
| `/es/medir-distancia-pupilar/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | pd-meter-es-desktop |
| `/try-on/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 50 ms | try-on-en-mobile |
| `/try-on/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | try-on-en-desktop |
| `/es/probador-gafas-virtual/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 110 ms | try-on-es-mobile |
| `/es/probador-gafas-virtual/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | try-on-es-desktop |
| `/glasses-size-calculator/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 50 ms | size-calculator-en-mobile |
| `/glasses-size-calculator/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | size-calculator-en-desktop |
| `/es/calculadora-talla-gafas/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | size-calculator-es-mobile |
| `/es/calculadora-talla-gafas/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | size-calculator-es-desktop |
| `/frames/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.024 | 70 ms | frames-en-mobile |
| `/frames/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0.01 | 0 ms | frames-en-desktop |
| `/es/monturas-a-tu-medida/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.029 | 0 ms | frames-es-mobile |
| `/es/monturas-a-tu-medida/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0.01 | 0 ms | frames-es-desktop |
| `/average-pupillary-distance/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | average-pd-en-mobile |
| `/average-pupillary-distance/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | average-pd-en-desktop |
| `/es/distancia-pupilar-media/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 50 ms | average-pd-es-mobile |
| `/es/distancia-pupilar-media/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | average-pd-es-desktop |
| `/face-shape-chart/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | face-shape-chart-en-mobile |
| `/face-shape-chart/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | face-shape-chart-en-desktop |
| `/es/tabla-formas-de-cara/` | mobile | 96 | 100 | 100 | 100 | 0.9 s | 0 | 220 ms | face-shape-chart-es-mobile |
| `/es/tabla-formas-de-cara/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | face-shape-chart-es-desktop |
| `/face-shapes/oval/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 60 ms | face-shape-oval-en-mobile |
| `/face-shapes/oval/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | face-shape-oval-en-desktop |
| `/es/forma-de-la-cara/ovalada/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 30 ms | face-shape-oval-es-mobile |
| `/es/forma-de-la-cara/ovalada/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | face-shape-oval-es-desktop |
| `/best-glasses-for-round-face/` | mobile | 99 | 100 | 100 | 100 | 0.9 s | 0 | 90 ms | best-glasses-round-en-mobile |
| `/best-glasses-for-round-face/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | best-glasses-round-en-desktop |
| `/es/gafas-para-cara-redonda/` | mobile | 100 | 100 | 100 | 100 | 1.1 s | 0 | 50 ms | best-glasses-round-es-mobile |
| `/es/gafas-para-cara-redonda/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | best-glasses-round-es-desktop |
