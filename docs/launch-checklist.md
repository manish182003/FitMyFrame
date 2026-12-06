# Launch checklist

Work through this in order. Items marked **(account)** need you to sign up somewhere. Items
marked **(cost)** may cost money. Neither was done during the build: per the brief, those
decisions are yours.

## 0. Before deploying

- [x] Logo and favicon: made with logofa.st (Lucide glasses, black rounded square) – `public/logo.svg`,
      `public/favicon.svg`; PNGs via `node scripts/generate-icons.mjs`. Optional: a wordmark or custom mark later.
- [x] Operator in privacy policy and terms (en + es): Manish Joshi, India; governing law India;
      contact gyaniexpert@gmail.com (2026-12-06). Optional: add a postal address.
- [x] Author and guide author: Manish Joshi (`src/config/site.ts`).
- [ ] Accuracy study: compare PD and face width with optician pupillometer measurements on real people,
      then update "What we have tested" on `/how-it-works/` with the actual method and results.
- [x] Medical reviewer: none. The reviewer feature was removed (2026-12-06); pages say plainly
      that content is not medically reviewed and cite sources instead.
- [ ] Set `launched` and every content `published`/`updated` date to the real launch date.
- [ ] Decide whether to keep or remove the SAMPLE frames (see §5). Do not launch with samples
      that look like real offers. They are clearly badged, but real feeds are better.
- [ ] Run `npm run build && npm test && npm run test:e2e`. All must pass, with no warnings.
- [ ] Run `npm run lighthouse` and check every score is at least 90, with Accessibility at 100.
- [ ] Test the camera tools on a real iPhone (Safari) and Android phone (Chrome) over HTTPS,
      using a preview deploy.

## 1–4. Hosting, email, search engines, analytics

All of these steps are in [`docs/DEPLOY.md`](DEPLOY.md):

- Cloudflare Workers
- the www redirect
- Email: the site uses gyaniexpert@gmail.com directly (no MX records on the domain; routing optional)
- Search Console with the top 20 URLs
- Bing and IndexNow
- GA4 and DebugView

Tick the items off there.

AI answer engines:

- [ ] `robots.txt` allows GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot and
      Google-Extended.
- [ ] `/llms.txt`, `/es/llms.txt` and `/llms-full.txt` load on the live site.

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

Ads are built but switched off (`src/config/ads.ts`). Turn them on only after the site has
traffic and you have decided to. Follow README → "Enabling ads": CSP domains, a certified CMP for
the EEA/UK, and privacy policy updates in every language.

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

## 7. Launch schedule

### Day 1 (launch day)

- [ ] Deploy (DEPLOY.md §3). Run the post-deploy `curl` checks and test the camera on a real
      iPhone and Android phone.
- [ ] Search Console: verify the property, submit the sitemap, request indexing for the top 20 URLs.
- [ ] Bing: import from Search Console, then run `npm run indexnow`.
- [ ] GA4: check DebugView. Then check that no GA cookie is set before Accept, using an EU VPN.
- [ ] Send a test email to gyaniexpert@gmail.com from the contact page link.
- [ ] Publish the site's Pinterest business profile **(account)** with the 7 face-shape pins
      from `/pins/` (one pin per board: "Glasses for your face shape").
- [ ] Post once on your own social profiles. Do not post in communities yet.

### Week 1

- [ ] **Directories (free, one per day; do not mass-submit):**

  | Directory              | URL                       | Angle                                     |
  | ---------------------- | ------------------------- | ----------------------------------------- |
  | AlternativeTo          | alternativeto.net         | Alternative to store-locked try-ons       |
  | Toolify                | toolify.ai                | AI face analysis that runs in the browser |
  | There's An AI For That | theresanaiforthat.com     | Face shape detector                       |
  | Futurepedia            | futurepedia.io            | Try-on and PD meter                       |
  | SaaSHub                | saashub.com               | Free glasses tools                        |
  | Uneed                  | uneed.best                | Launch listing                            |
  | Indie Hackers          | indiehackers.com/products | Product page and build story              |

- [ ] **Product Hunt (account), aim for a Tuesday–Thursday about 2 weeks after launch:**
  - Tagline: "Measure your face for glasses – privately, in your browser".
  - Gallery: try-on, Fit Profile and face shape chart (use screenshots, never real faces
    without consent).
  - First comment: why it exists, the privacy model, what is not tested yet (no accuracy study).
  - Prepare the listing in week 1 and schedule it. Do not ask for upvotes.
- [ ] Watch Search Console coverage, hreflang errors and Core Web Vitals.
- [ ] Check GA4 for `scan_started` without a matching `scan_completed`. A gap points to a camera
      problem on some device.
- [ ] Re-run Lighthouse on the live URL (`npm run lighthouse` against production, or PageSpeed
      Insights).
- [ ] Ask a native Spanish speaker to review the legal and medical pages (docs/i18n-keywords.md).

### Reddit plan (week 1 onwards, slow and helpful)

| Community                        | What to do                                                                                                         | What not to do                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| r/glasses, r/eyeglasses          | Answer "what's my PD / what size do I need" with a full answer; link the PD ruler or calculator only when it helps | No launch post, no repeated links |
| r/SideProject, r/webdev          | One build post: on-device MediaPipe, privacy, Astro static site                                                    | No affiliate links                |
| r/privacy (read the rules first) | Only if the rules allow it: how camera tools can work without uploads                                              | No marketing tone                 |
| r/OculusQuest, r/virtualreality  | Answer IPD questions with the ANSUR II average PD data page                                                        | No tool spam                      |

Rules:

- Read each subreddit's self-promotion rules first.
- Keep it to at most 1 link per 10 helpful comments.
- Always disclose that you built the site.

### Pinterest schedule (weeks 1–8)

- [ ] Week 1: 7 face-shape pins (already generated in `/pins/`).
- [ ] Weeks 2–3:
  - the face shape chart as one pin;
  - the PD ruler ("printable PD ruler");
  - the average PD infographic.
- [ ] Weeks 4–8:
  - 2 pins a week: best-glasses pages (7) and hairstyle pages (7);
  - Spanish versions of the face-shape pins on a separate board ("Gafas según tu forma de cara"),
    if Spanish traffic appears.
- [ ] Every pin links to its page; no affiliate links on Pinterest.

### Embed outreach list (weeks 2–6)

Offer the face shape chart (`/face-shape-chart/`, embed code with credit link) and the
embeddable PD meter (`/embed/`). Find targets with these searches. Contact each one personally,
with no templates in bulk:

| Target type                            | Search to find them                         | Offer                                             |
| -------------------------------------- | ------------------------------------------- | ------------------------------------------------- |
| Hair stylists and salon blogs          | "face shape haircut guide" blog             | Face shape chart embed                            |
| Men's grooming blogs                   | "beard styles for face shape"               | Chart plus beard pages                            |
| Independent opticians' blogs           | "glasses for your face shape" optician blog | Chart; PD meter embed for their customers         |
| Budget-glasses and frugal-living blogs | "how to buy glasses online cheap"           | Printable PD ruler, PD meter embed                |
| VR/AR forums and wikis                 | "IPD setting" guide                         | Average PD data page                              |
| School nurse and low-vision resources  | "children's glasses resources"              | PD ruler (with the "child: see an optician" note) |

Track contacts in a simple sheet: site, contact, date, reply, link (yes/no). Follow up once.

### Month 1

- [ ] Search Console: check queries per page. Rewrite titles and descriptions only where CTR is
      clearly low for a page ranking in the top 10.
- [ ] Apply to affiliate programs (§5) now that the site has been live for a few weeks.
- [ ] Check Ahrefs volumes for the keywords in docs/i18n-keywords.md and decide whether
      Portuguese is the next language.
- [ ] Run `npm run seo:audit` and `node scripts/check-sources.mjs` again after any content change.
- [ ] Look for unlinked mentions of FitMyFrames and ask for a link.
- [ ] Review the error console reports (or an endpoint, if one has been set up) for camera
      failures by browser.
- [ ] Start the accuracy study with an optician (§0). Publish results only once they exist.
