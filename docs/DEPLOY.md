# Deploying FitMyFrames

**Status: not deployed.** Everything below is prepared; nothing has been published. Run the
deploy only after you approve it.

## Decision: Cloudflare Workers (static assets), not Pages

|                                                                   | Workers + static assets (chosen)                                             | Pages                                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------- |
| Cloudflare's direction                                            | Recommended for new projects; new features land here first                   | Maintained, but Cloudflare points new projects to Workers |
| Cost for this site                                                | Free: static asset requests are free and unlimited; no Worker script runs    | Free                                                      |
| `_headers` / `_redirects`                                         | Supported (same syntax)                                                      | Supported                                                 |
| Preview / `*.dev` URLs                                            | Can be switched off completely (`workers_dev: false`, `preview_urls: false`) | `*.pages.dev` always exists (we mark it noindex)          |
| Future server code (IndexNow on deploy, form handler, feed proxy) | Add a Worker script to the same project                                      | Separate Pages Functions                                  |

The site is fully static (`dist/`), so a Worker with **assets only** is the simplest setup: there
is no server code to maintain and no request-based billing.

Config: [`wrangler.jsonc`](../wrangler.jsonc).

- `assets.directory: ./dist`
- `html_handling: auto-trailing-slash`, which turns `/pd-meter` into `/pd-meter/` (matching `trailingSlash: 'always'`)
- `not_found_handling: 404-page`, which serves `dist/404.html` with status 404
- `workers_dev: false` and `preview_urls: false`
- custom domain `fitmyframes.com`

## 1. Domain: Spaceship → Cloudflare

The domain is registered at Spaceship, and its DNS moves to Cloudflare.

1. In the Cloudflare dashboard, add the site `fitmyframes.com` (Free plan) — done.
2. At Spaceship, open **Domain list → fitmyframes.com → Nameservers** and set them to the two
   Cloudflare nameservers shown in the dashboard. Done; Cloudflare shows "Active" once the change
   has propagated, which can take up to 24 hours. **Status on 2026-12-06: Active.**
3. At Spaceship, keep **domain auto-renew** on. This is the only recurring cost: the domain
   renewal at Spaceship.
4. In Cloudflare, check these settings:
   - **SSL/TLS → Edge Certificates:** "Always Use HTTPS" on, minimum TLS 1.2.
   - Leave HSTS in the dashboard **off**, because `_headers` already sends it.

## 2. Build settings

| Setting          | Value                                                                             |
| ---------------- | --------------------------------------------------------------------------------- |
| Build command    | `npm run build` (runs `astro check`, then `astro build`)                          |
| Deploy command   | `npx wrangler deploy`                                                             |
| Output directory | `dist` (set in `wrangler.jsonc`)                                                  |
| Node version     | 24 (set `NODE_VERSION=24` as a build variable; `package.json` requires ≥ 22.23.4) |
| Root directory   | `/`                                                                               |

### Environment variables (build-time)

| Name           | Required | Value                                                                      |
| -------------- | -------- | -------------------------------------------------------------------------- |
| `NODE_VERSION` | yes      | `24`                                                                       |
| `PUBLIC_GA_ID` | no       | GA4 measurement ID `G-XXXXXXXXXX`. If it is empty, no Google script loads. |

`PUBLIC_*` values are compiled into the HTML at build time. After you change one, redeploy.

## 3. Deploy

Choose **one** of the two options below.

### Option A: Git-connected (Workers Builds), recommended

1. Push the repo to GitHub, in a private repo.
2. In Cloudflare, open **Workers & Pages → Create → Import a repository**, pick the repo and the
   `main` branch, and enter the build settings above, including the build variables.
3. Turn off **"Builds for non-production branches"**, so no preview URLs are created.
4. Every push to `main` then builds and deploys.

### Option B: From this computer

```sh
npx wrangler login          # once, opens the browser
npm run deploy:dry          # validates wrangler.jsonc, uploads nothing
npm run deploy              # build + wrangler deploy
```

Set `PUBLIC_GA_ID` in your shell or in `.env` before `npm run deploy`, because the build runs
locally.

### Rollback

Open **Workers & Pages → fitmyframes → Deployments → Rollback**, or run `npx wrangler rollback`.

## 4. www → apex redirect

The `custom_domain` route in `wrangler.jsonc` creates the DNS record for `fitmyframes.com`
automatically on the first deploy. For `www`:

**Both steps below are done (2026-12-06):**

1. **DNS:** `AAAA www → 100::`, Proxied. This is a placeholder address; Cloudflare answers before
   any origin is contacted.
2. **Rules → Redirect Rules:** "Redirect from WWW to root [Template]", enabled:
   - match: `https://www.*`
   - target: `https://${1}`
   - status 301, with "Preserve query string" on

   Plain `http://` requests are first upgraded by "Always Use HTTPS".

3. Test it:

   ```sh
   curl -sI https://www.fitmyframes.com/pd-meter/?a=1
   ```

   The response should be `301` with `location: https://fitmyframes.com/pd-meter/?a=1`.

**AI crawlers:** under **AI Crawl Control → Security**, no crawler is blocked, which matches
`robots.txt`. "Bot Preference Sync" (which would add Cloudflare's text to robots.txt) is off.
Keep both settings this way unless you decide otherwise.

## 5. Keeping preview hosts out of search

- `wrangler.jsonc` sets `workers_dev: false` and `preview_urls: false`, so the site has no
  `*.workers.dev` address and no preview URLs.
- If either is switched on later, `public/_headers` sends `X-Robots-Tag: noindex` on
  `*.workers.dev` (and on `*.pages.dev`).
- The canonical tags always point to `https://fitmyframes.com/…`.

## 6. Email: contact@ and hello@ → Gmail (free)

1. Open **Email → Email Routing → Get started**. Cloudflare adds the MX and SPF records; accept
   them.
2. **Destination addresses:** add your Gmail address and click the verification email Cloudflare
   sends.
3. **Custom addresses:** create `hello@fitmyframes.com` → Gmail and `contact@fitmyframes.com` →
   Gmail. Optionally add a catch-all → Gmail.
4. Test it by sending a message from another account to both addresses.
5. Optional: to reply _as_ hello@ from Gmail, use **Settings → Accounts → Send mail as**. This
   needs an SMTP provider; Cloudflare Email Routing only receives mail.

## 7. Google Search Console

1. Go to <https://search.google.com/search-console> and click **Add property → Domain** →
   `fitmyframes.com`.
2. Copy the `google-site-verification=…` TXT record. In Cloudflare, open **DNS → Add record**:
   type TXT, name `@`, and paste the value. Then click **Verify**. A Domain property covers http,
   https, www and the apex.
3. Go to **Sitemaps** and submit `https://fitmyframes.com/sitemap-index.xml`. It lists
   `sitemap-en-0.xml` and `sitemap-es-0.xml`.
4. In **URL Inspection**, run "Request indexing" for these 20 URLs, in this order:

|   # | URL                                                       |
| --: | --------------------------------------------------------- |
|   1 | https://fitmyframes.com/                                  |
|   2 | https://fitmyframes.com/face-shape-detector/              |
|   3 | https://fitmyframes.com/pd-meter/                         |
|   4 | https://fitmyframes.com/try-on/                           |
|   5 | https://fitmyframes.com/glasses-size-calculator/          |
|   6 | https://fitmyframes.com/average-pupillary-distance/       |
|   7 | https://fitmyframes.com/face-shape-chart/                 |
|   8 | https://fitmyframes.com/pd-ruler/                         |
|   9 | https://fitmyframes.com/frames/                           |
|  10 | https://fitmyframes.com/how-to-read-glasses-prescription/ |
|  11 | https://fitmyframes.com/best-glasses-for-round-face/      |
|  12 | https://fitmyframes.com/best-glasses-for-oval-face/       |
|  13 | https://fitmyframes.com/face-shapes/oval/                 |
|  14 | https://fitmyframes.com/face-shapes/round/                |
|  15 | https://fitmyframes.com/guides/                           |
|  16 | https://fitmyframes.com/es/                               |
|  17 | https://fitmyframes.com/es/detector-forma-de-cara/        |
|  18 | https://fitmyframes.com/es/medir-distancia-pupilar/       |
|  19 | https://fitmyframes.com/es/probador-gafas-virtual/        |
|  20 | https://fitmyframes.com/es/gafas-para-cara-redonda/       |

5. After 3–7 days, check:
   - **Pages** (indexing)
   - **Enhancements** (Breadcrumbs, FAQ)
   - **Core Web Vitals**
   - **International targeting**: hreflang errors should be zero

## 8. Bing Webmaster Tools and IndexNow

1. Go to <https://www.bing.com/webmasters>, click **Import from Google Search Console**, and
   import the property and its sitemap.
2. IndexNow:
   - The key file is `public/051eb517e2a92e1a2ed04e070107e2a5.txt`. It is deployed with the site.
   - After each deploy, run `npm run build && npm run indexnow` to ping api.indexnow.org with
     every sitemap URL. A response of 200 or 202 means the ping was accepted.
   - `npm run indexnow -- --dry` shows the request without sending it.
   - Alternatively, turn on **Cloudflare → Caching → Configuration → Crawler Hints**, which sends
     IndexNow pings automatically when content changes. Use one method, not both.

## 9. GA4 and DebugView

1. Go to <https://analytics.google.com> and create a property `FitMyFrames` (time zone and
   currency as you prefer). Create a **Web** data stream for `https://fitmyframes.com`.
2. Turn **Enhanced measurement → Form interactions** off; the site has no forms to track.
3. Copy the measurement ID `G-…`. Set it as the `PUBLIC_GA_ID` build variable (Option A) or in
   `.env` (Option B), then redeploy.
4. Open `https://fitmyframes.com/?debug_mode=1` and accept analytics in the cookie banner. In GA4,
   open **Admin → DebugView** and check that `page_view`, `scan_started` and `scan_completed`
   arrive.
5. Register the custom dimensions and key events listed in the README ("GA4 and DebugView").
6. **Admin → Data retention:** 2 months is enough and the most private option.
7. Consent: Consent Mode v2 defaults are already in the page:
   - EEA/UK/CH: everything is denied until the visitor accepts.
   - Elsewhere: analytics is on and ads are off.

## 10. Before and after the deploy

Before:

```sh
npm ci
npm run build          # astro check + build, 117 pages (en 89, es 28)
npm test               # unit tests
npm run test:e2e       # Playwright, desktop + mobile
npm run seo:audit      # 0 errors expected
node scripts/check-sources.mjs
npm run deploy:dry
```

After the first deploy:

```sh
curl -sI https://fitmyframes.com/ | grep -iE "strict-transport|content-security|permissions-policy|x-content-type"
curl -sI https://fitmyframes.com/_astro/<any-file>.js | grep -i cache-control   # immutable
curl -s -o /dev/null -w "%{http_code}\n" https://fitmyframes.com/does-not-exist/  # 404
curl -s https://fitmyframes.com/robots.txt | tail -2
curl -s https://fitmyframes.com/sitemap-index.xml
curl -s https://fitmyframes.com/ads.txt   # empty while ads are off
```

Then open the PD meter and try-on on a real iPhone (Safari) and an Android phone (Chrome), and
check that the camera prompt appears and works. Camera access only works over HTTPS.

## Costs and accounts

| Item                                                                   | Account             | Cost                |
| ---------------------------------------------------------------------- | ------------------- | ------------------- |
| Cloudflare (DNS, Workers static assets, Email Routing, Redirect Rules) | Cloudflare (exists) | Free                |
| Domain renewal                                                         | Spaceship (exists)  | Yearly renewal fee  |
| Google Search Console, GA4                                             | Google              | Free                |
| Bing Webmaster Tools, IndexNow                                         | Microsoft account   | Free                |
| AdSense (later, optional)                                              | Google              | Free; revenue share |
