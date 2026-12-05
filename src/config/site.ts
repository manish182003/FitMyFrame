/** Global site settings. Edit here; everything else reads from this file. */
export const site = {
  name: 'FitMyFrames',
  url: 'https://fitmyframes.com',
  tagline: 'Glasses that fit your face',
  description:
    'Find glasses that fit your face: face shape, PD and frame size in one free, private camera scan, then frames in your exact size from several stores.',
  locale: 'en_US',
  lang: 'en',
  /** Contact address (set up Cloudflare Email Routing before launch, see docs/launch-checklist.md). */
  email: 'hello@fitmyframes.com',
  /** Logo mark (made with logofa.st). After changing it, run node scripts/generate-icons.mjs. */
  logo: '/logo.svg',
  ogDefault: '/og-default.png',
  /** Social profiles for Organization schema "sameAs". Add when they exist. */
  sameAs: [] as string[],
  /**
   * Medical reviewer – PLACEHOLDER. Fill in a real, consenting, licensed optician/optometrist.
   * While `name` is empty the site shows "Medical review: pending" and emits no reviewer schema.
   */
  reviewer: {
    name: '',
    credentials: '', // e.g. "OD" or "ABOC-certified optician"
    url: '', // a page that verifies the person (license lookup / professional profile)
  },
  /** Author/organization shown on articles. */
  author: { name: 'FitMyFrames Editorial Team', url: '/about/' },
  /**
   * Guide author – PLACEHOLDER. Fill in the real person who writes the guides (name, role, a
   * one-sentence bio and a profile URL). While `name` is empty, guides show the editorial team.
   */
  guideAuthor: {
    name: '',
    role: '',
    bio: '',
    url: '',
  },
  /** Date the site's content was first published (update on launch day). */
  launched: '2026-12-05',
} as const;

export type Site = typeof site;
