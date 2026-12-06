# Affiliate programs

Checked on **2026-12-06**. "Official" means the figure appears on the brand's or network's own
page; "aggregator" means it only appears on third-party directories (affi.io, FlexOffers,
LinkClicky, Shopper.com, etc.), which disagree with each other and may be out of date. Final
terms are whatever the network dashboard shows after you apply.

## Before applying: the site must be live

On 2026-12-06 `fitmyframes.com` had no A/AAAA record (DEPLOY.md: "not deployed"). Every
network below reviews the website by hand (Impact, CJ, Awin, ShareASale, Skimlinks, Sovrn,
Amazon). An application for a domain that does not load is rejected, and some networks do not let
you re-apply quickly. **Deploy first, then apply.**

What reviewers look at, and the site's status:

| Reviewer checks                                  | FitMyFrames                                                    |
| ------------------------------------------------ | -------------------------------------------------------------- |
| Site loads, real original content                | Yes, after deploy (tools + guides + 7 face-shape pages, en/es) |
| About, contact, privacy policy with a real owner | Yes: Manish Joshi, India, gyaniexpert@gmail.com                |
| Affiliate disclosure page                        | Yes (`/affiliate-disclosure/`)                                 |
| Traffic                                          | None yet. State honestly that the site is new                  |
| Frame listings                                   | 18 clearly marked samples until feeds arrive                   |

## Step 1 results

| #   | Program                | Network (verified?)                                     | Commission                                              | Cookie                                  | Feed / creatives                                      | Notes                                                                                                                                                        |
| --- | ---------------------- | ------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **Zenni Optical**      | Impact (official page)                                  | Not stated officially. Aggregators: 1.8–3% to ~20%      | Not stated (aggregator: 7 days)         | Banners, logos, text links (official). No feed stated | Sign-up: app.impact.com/campaign-promo-signup/Zenni-Optical.brand                                                                                            |
| 2   | **EyeBuyDirect**       | CJ (official join link: signup.cj.com, cid=6273459)     | "Up to 15% of the total of every sale" (official)       | Not stated                              | Not stated                                            | Also listed on FlexOffers at much lower rates                                                                                                                |
| 3   | **GlassesUSA.com**     | Impact (official page glassesusa.com/affiliates)        | "Up to 30%" (official)                                  | Not stated (aggregators: 30 or 45 days) | Not stated                                            | Officially wants review/comparison sites and blogs, which fits us. Cuelinks lists PPC/SEM/Google Ads as not allowed                                          |
| 4   | **Warby Parker (US)**  | Awin (aggregators; Awin merchant ID 17226)              | Aggregators disagree: 5–20%                             | Aggregators: 45 days                    | Unknown                                               | Awin terms page returned 404 when fetched. Check inside Awin. Its terms ban links on Warby's social pages and require a disclosure                           |
| 5   | **SmartBuyGlasses**    | Awin (official Awin profiles)                           | 8% of net product value (UAE profile, official on Awin) | 30 days (official on Awin)              | **Full product feed + creatives via Awin** (official) | The profiles found were UAE (128567) and ZA. Look for the US/global store inside Awin. Wants content, review and comparison sites                            |
| 6   | CTG Eyewear (KeraLink) | Impact (aggregator, unconfirmed)                        | 25% **not found** anywhere                              | Unknown                                 | Unknown                                               | Profits go to the KeraLink charity. Low priority                                                                                                             |
| 7   | Ray-Ban / Oakley       | CJ (Ray-Ban's own page per search snippet)              | Aggregators: about 6–8%                                 | Unknown                                 | Unknown                                               | Official pages blocked automated fetch (403). Check in CJ. Low rate, and they are style brands, not fit tools                                                |
| 8a  | Payne Glasses          | No program found                                        | –                                                       | –                                       | –                                                     | Official page did not load. Skip                                                                                                                             |
| 8b  | Lensmart               | Awin / FlexOffers / ShareASale (aggregators)            | Awin: 6–20%                                             | 30 days                                 | Unknown                                               | lensmart.com/affiliate redirects to Walgreens. Check whether the US store still operates                                                                     |
| 8c  | Firmoo                 | FlexOffers / Awin / Impact (aggregators)                | 0.8–10% (conflicting)                                   | 7–30 days                               | Unknown                                               | Low priority                                                                                                                                                 |
| 8d  | Zeelool                | Awin (merchant 40012), Impact                           | About 6% (Awin)                                         | 30 days                                 | Unknown                                               | Awin terms: no direct linking from search engines                                                                                                            |
| 8e  | **Vint & York**        | ShareASale (official page; ShareASale now runs on Awin) | "Competitive" (no figure on the official page)          | 30 days (official)                      | **Banners, text links and a data feed** (official)    | Join: shareasale.com/shareasale.cfm?merchantID=99026                                                                                                         |
| 8f  | Liingo Eyewear         | Impact (FMTC)                                           | Unknown                                                 | 30–45 days (aggregators)                | Deep linking (aggregator)                             | Medium priority                                                                                                                                              |
| 9   | Amazon Associates (US) | Direct                                                  | Category rates (not on the fetched page)                | 24 h                                    | Links via SiteStripe/API, no feed                     | Official: about 10+ original posts, content within the last 60 days, 3 qualified sales within 180 days or the account closes                                 |
| 10a | Skimlinks              | Direct                                                  | Revenue share (not checked)                             | Per merchant                            | Auto-links                                            | Official FAQ (search): brand-new sites with little engagement are "typically not approved", and the first decision is final. **Wait until there is traffic** |
| 10b | Sovrn Commerce         | Direct                                                  | Revenue share                                           | Per merchant                            | Auto-links                                            | Manual review, about 5 business days. Submit site → install → clicks → approval                                                                              |

No official page said anything about publishers based in India. Impact, CJ, Awin and Amazon
accept non-US publishers, but they will ask for tax forms (W-8BEN for a non-US individual) and
payout details. Those are yours to fill in.

## Recommended order (after deploy)

1. **GlassesUSA** (Impact): highest official rate (up to 30%) and asks for review/comparison sites.
2. **EyeBuyDirect** (CJ): up to 15%, low prices that match our audience. Same CJ account works for Ray-Ban later.
3. **Zenni Optical** (Impact): same Impact account as GlassesUSA. Biggest budget brand in the US.
4. **SmartBuyGlasses** (Awin): official **product feed**, which `frames:import` needs.
5. **Vint & York** (ShareASale/Awin): official **data feed**. Same Awin account.
6. **Warby Parker** (Awin): strong brand. Apply once the site has some content history.

Later, once the site has traffic: Amazon Associates (only for accessories: PD rulers, cleaning
kits, reading and blue-light glasses; the 180-day / 3-sale clock starts at sign-up, so do not
join early), Skimlinks, Sovrn.

## Applications log

Never write passwords or tokens here.

| Network | Brand | Date applied | Status                              | Login URL |
| ------- | ----- | ------------ | ----------------------------------- | --------- |
| –       | –     | –            | Not applied (site not deployed yet) | –         |
