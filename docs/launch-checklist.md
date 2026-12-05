# Launch checklist

Work through this in order. Items marked **(account)** need you to sign up somewhere. Items
marked **(cost)** may cost money. Neither was done during the build: per the brief, those
decisions are yours.

## 0. Before deploying

- [x] Logo and favicon: made with logofa.st (Lucide glasses, black rounded square) – `public/logo.svg`,
      `public/favicon.svg`; PNGs via `node scripts/generate-icons.mjs`. Optional: a wordmark or custom mark later.
- [ ] Fill in the operator's legal name, postal address and governing law in
      `src/content/pages/privacy.md` and `terms.md`, then remove the placeholder notices. Have
      both reviewed by a qualified professional.
- [ ] Guide author: optional. Fill `site.guideAuthor` in `src/config/site.ts` only with a real person who
      agrees to be named; until then guides credit the FitMyFrames Editorial Team.
- [ ] Accuracy study: compare PD and face width with optician pupillometer measurements on real people,
      then update "What we have tested" on `/how-it-works/` with the actual method and results.
- [ ] Medical reviewer: find a licensed optometrist or optician who agrees to review the PD and
      disclaimer pages. Add them to `src/config/site.ts` → `reviewer` **only after** the review
      is done. Leave it empty otherwise.
- [ ] Set `launched` and every content `published`/`updated` date to the real launch date.
- [ ] Decide whether to keep or remove the SAMPLE frames (see §5). Do not launch with samples
      that look like real offers. They are clearly badged, but real feeds are better.
- [ ] Run `npm run build && npm test && npm run test:e2e`. All must pass, with no warnings.
- [ ] Run `npm run lighthouse` and check every score is at least 90, with Accessibility at 100.
- [ ] Test the camera tools on a real iPhone (Safari) and Android phone (Chrome) over HTTPS,
      using a preview deploy.

## 1. Hosting: Cloudflare Pages **(account, free tier)**

- [ ] Create a Cloudflare account and add `fitmyframes.com`. Move the nameservers from your
      registrar to Cloudflare.
- [ ] Create a Pages project named `fitmyframes`, either with `npx wrangler login` and then
      `npm run deploy`, or by connecting the Git repo.
- [ ] Add the custom domains `fitmyframes.com` and `www.fitmyframes.com`, with a redirect rule
      from www to the apex.
- [ ] Turn on "Always Use HTTPS". Leave Cloudflare's own analytics/beacon off, or update the
      privacy policy if you turn it on.
- [ ] Check that response headers on a live page match `public/_headers`, and that
      `https://fitmyframes.pages.dev/` returns `X-Robots-Tag: noindex`.
- [ ] Check that `/sitemap-index.xml`, `/robots.txt`, `/llms.txt` and `/ads.txt` load.

## 2. Email: Cloudflare Email Routing **(free)**

- [ ] In Cloudflare, open Email → Email Routing and enable it. This adds the MX and TXT records.
- [ ] Route `hello@fitmyframes.com` to your personal inbox and verify the destination address.
- [ ] Send a test email from another account.
- [ ] Optional: set up "Send mail as" in Gmail so replies come from hello@. This needs an SMTP
      provider.

## 3. Search engines

### Google Search Console **(account)**

- [ ] Add a **Domain** property for `fitmyframes.com` and verify it with the DNS TXT record in
      Cloudflare.
- [ ] Submit `https://fitmyframes.com/sitemap-index.xml`.
- [ ] Use URL Inspection → "Request indexing" for `/`, `/face-shape-detector/`, `/pd-meter/`,
      `/glasses-size-calculator/`, `/average-pupillary-distance/` and `/face-shape-chart/`.
- [ ] After a few days, check Pages (indexing), Enhancements (FAQ, Breadcrumbs) and Core Web
      Vitals.

### Bing Webmaster Tools **(account)**

- [ ] Sign in and use **Import from Google Search Console**. This also covers DuckDuckGo and
      Yahoo results, which use Bing's index.
- [ ] Submit the sitemap and check the robots.txt tester.
- [ ] Optional: enable IndexNow. This needs a key file in `public/` and a ping on deploy.

### AI answer engines

- [ ] `robots.txt` already allows GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot,
      PerplexityBot and Google-Extended. Keep it that way unless you decide otherwise.
- [ ] Check that `/llms.txt` lists the key pages. Update it when you add pages.

## 4. Analytics: GA4 **(account, free)**

- [ ] Create a GA4 property in the US time zone and currency, and a Web stream for
      `https://fitmyframes.com`. Turn **off** Enhanced measurement → "Form interactions".
- [ ] Set data retention to 14 months and turn off Google Signals. Signals would require a
      privacy policy update.
- [ ] Add `PUBLIC_GA_ID` in Cloudflare Pages environment variables (Production), then redeploy.
- [ ] Verify with DebugView (README → "GA4 and DebugView"). Check every custom event fires once
      and that no event contains exact measurements.
- [ ] Register the custom dimensions and mark `scan_completed` and `affiliate_click` as key
      events.
- [ ] Link Search Console to GA4 (Admin → Product links).
- [ ] From an EU VPN, check that no GA cookies are set before you click Accept.

## 5. Affiliate programs **(accounts; approval needs the live site)**

Apply **after** the site is live, with real content, the privacy policy and the affiliate
disclosure visible. Check each program's current terms on its own site before applying. Program
details change, so verify the network for each store at signup.

| Store           | Network to check    | Notes                                                |
| --------------- | ------------------- | ---------------------------------------------------- |
| Zenni Optical   | Impact (check)      | Ask whether product feeds include frame measurements |
| GlassesUSA      | CJ (check)          |                                                      |
| SmartBuyGlasses | CJ (check)          | International, useful for Phase 3                    |
| EyeBuyDirect    | check on their site |                                                      |
| Warby Parker    | check on their site | May not run a public program                         |

For each approval:

- [ ] Read the terms on links, images, price display, coupons and trademark bidding.
- [ ] Fill in `src/config/affiliates.ts` (network, programUrl, affiliateId, trackingTemplate) and
      set `enabled: true` (see `docs/frames-feed.md` §3).
- [ ] Import products from the feed and remove the SAMPLE entries (`docs/frames-feed.md` §4).
- [ ] Update `/affiliate-disclosure/` with the programs you belong to.
- [ ] Click-test one `/go/` link per store and confirm the network records it.

Ads (AdSense, Ezoic and similar) are **not** planned for Phase 1. If added later, never place them
on camera tool pages. Put the network's line in `public/ads.txt` and update the privacy policy
and consent banner, because ad cookies are currently always denied.

## 6. Backlinks plan (first 90 days)

Honest, low-cost tactics that fit the site's linkable assets:

1. **Face shape chart embed.** The chart at `/face-shape-chart/` is free to embed with a credit
   link. Offer it to hair stylists, beauty and men's grooming bloggers, and optician practice
   blogs that already write "glasses for your face shape" posts but have no diagram.
2. **PD data page as a reference.** Offer `/average-pupillary-distance/` to VR/AR headset,
   binocular and 3D display forums and blogs that discuss IPD settings. ANSUR II is a strong
   citation.
3. **Printable PD ruler.** Suggest it on resource pages of low-vision charities, school nurse
   resources and budget-glasses guides. It is free, private and has no store lock-in.
4. **Helpful answers.** Answer "what's my PD / what size glasses" questions in communities
   (Reddit r/glasses, r/eyeglasses, Quora) with a full answer first and a link only where it
   adds value. Follow each community's self-promotion rules.
5. **Product directories.** Submit the tools to free web-tool directories and to "Show HN" /
   Product Hunt **(account)** with a privacy-first angle ("face analysis that never leaves your
   browser").
6. **Unlinked mentions.** After launch, search monthly for "FitMyFrames" mentions without links
   and ask politely for a link.
7. **Don't:** buy links, use PBNs, swap links at scale, or publish guest posts with keyword
   anchors.

Track referring domains in Search Console → Links each month.

## 7. After launch: week 1

- [ ] Watch Search Console coverage and Core Web Vitals.
- [ ] Check GA4 for `scan_started` without a matching `scan_completed`. A gap points to camera
      problems on some device.
- [ ] Re-run Lighthouse on the live URL.
- [ ] Check the email inbox for bug reports.
