# QA checklist

Automated checks run on every change; the manual list below is for a person with real devices
before launch and after big changes. "Emulated" means Playwright device emulation on Windows,
not a real device.

## Automated (run before every deploy)

| Check                                                                 | Command                                         | Last result (2026-12-06)                                                                                  |
| --------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Types and content schemas                                             | `npm run check`                                 | 0 errors, 0 warnings                                                                                      |
| Unit tests (maths, i18n dictionaries and routes, error scrubbing)     | `npm test`                                      | 146 passed                                                                                                |
| End-to-end, desktop Chromium + Pixel 7 (emulated)                     | `npm run test:e2e`                              | 186 passed, 2 skipped (desktop-only / mobile-only cases)                                                  |
| End-to-end, Microsoft Edge (installed, desktop)                       | `npx playwright test` with `channel: 'msedge'`  | 93 passed, 1 skipped                                                                                      |
| SEO audit of `dist/`                                                  | `npm run seo:audit`                             | 0 errors, 7 warnings (footer-only links to legal pages, by design)                                        |
| Every Sources link                                                    | `node scripts/check-sources.mjs`                | 31 URLs, 0 failures (2 iso.org pages block bots – opened manually)                                        |
| Lighthouse, 10 pages × en/es × mobile/desktop                         | `npm run lighthouse`                            | 40 runs: performance 96–100, accessibility 100, best practices 100, SEO 100 (`docs/lighthouse/README.md`) |
| Outbound store links use `/go/` + `rel="sponsored nofollow noopener"` | e2e `consent-affiliate.spec.ts` and `seo:audit` | pass                                                                                                      |

The e2e suite covers, per language: every translated page returns 200 with `lang="es"`, one H1,
canonical and hreflang back to English; the language switcher keeps the same page; the 404 page
searches and speaks Spanish under `/es/`; the camera tools with a fake camera (allowed), the
consent banner and settings page, the try-on snapshot, the size calculator and frames finder.

## Browser coverage

| Browser / device               | How tested                                                                        | Result                    |
| ------------------------------ | --------------------------------------------------------------------------------- | ------------------------- |
| Chrome desktop (Chromium 1255) | Playwright, automated                                                             | Pass                      |
| Android Chrome                 | **Emulated** (Playwright Pixel 7: viewport, touch, UA)                            | Pass                      |
| Microsoft Edge desktop         | Playwright with the installed Edge (`channel: 'msedge'`)                          | Pass                      |
| Firefox desktop                | **Not tested** – the Playwright Firefox build is not installed (needs a download) | To do manually            |
| Safari macOS                   | **Not tested** – needs a Mac (Playwright WebKit on Windows is not Safari)         | To do manually            |
| iOS Safari                     | **Not tested** – needs a real iPhone; camera behaviour differs from desktop       | To do manually (required) |
| Real Android phone             | **Not tested** on hardware                                                        | To do manually (required) |

## Manual checklist

Use a preview deploy or the live site over HTTPS (camera access needs HTTPS outside localhost).

### Camera states – on each of: iPhone Safari, Android Chrome, desktop Chrome, Firefox, Safari

- [ ] **Allowed:** PD meter, face shape detector, fit scan and try-on start; guide text updates;
      results show ± ranges; the camera light turns off after the scan.
- [ ] **Denied:** block the camera in the browser prompt → the message explains how to allow it
      and offers the photo option / printable ruler; nothing breaks.
- [ ] **No camera:** a desktop without a webcam (or camera disabled in the OS) → "no camera
      found" message and the ruler / photo alternatives.
- [ ] **Camera in use by another app** → "camera is in use" message.
- [ ] **Photo mode** in try-on and detector works with a front-facing photo; nothing is uploaded
      (DevTools → Network shows no upload).

### Conditions

- [ ] **Slow network:** DevTools → Network → "Slow 4G": pages are readable before the face model
      loads; the loading state is shown; no layout jump when the consent banner appears.
- [ ] **Offline:** load a tool page, go offline, start the camera → the offline message appears
      instead of a generic error.
- [ ] **Dark mode:** switch the theme toggle and the OS setting; check contrast on tool results,
      tables, the consent banner and the 404 search.
- [ ] **Keyboard only:** Tab through header (Guides menu, language switcher), consent banner
      (Reject is first), each tool, the try-on (arrow keys switch frames), the 404 search.
      Focus is always visible; Escape closes menus.
- [ ] **Screen reader** (NVDA on Windows, VoiceOver on iOS/macOS): buttons and inputs have
      labels; tool progress and results are announced (`aria-live`); language switcher items are
      read in their own language; "(English)" is announced on English-only links in Spanish.
- [ ] **Zoom 200% and 320 px width:** no sideways scrolling (`node scripts/audit-site.mjs` checks
      this automatically for every page).
- [ ] **Print:** the PD ruler prints at 100% and the 50 mm check line measures 50 mm.

### Languages

- [ ] Every Spanish page: no English left in visible UI (source titles stay in their original
      language by design), dates in Spanish format, decimal commas.
- [ ] Language switcher on every page type keeps the same page; English-only pages (guides,
      hairstyles, beards) show "(English)" in the Spanish menus.
- [ ] Spanish tool results (PD, face shape, size calculator, Fit Profile text copy) are Spanish.

### Privacy and consent

- [ ] First visit from an EU IP: banner shows, no `_ga` cookie before Accept.
- [ ] Reject → reload → no banner; `fmf.consent` is `{"analytics":"denied","ads":"denied"}`.
- [ ] Cookie settings page saves analytics and ads separately.
- [ ] With `PUBLIC_GA_ID` set: DebugView receives events after Accept, none with exact
      measurements.
