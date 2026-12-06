/** Global site settings. Edit here; everything else reads from this file. */
export const site = {
  name: 'FitMyFrames',
  url: 'https://fitmyframes.com',
  tagline: 'Glasses that fit your face',
  description:
    'Find glasses that fit your face: face shape, PD and frame size in one free, private camera scan, then frames in your exact size from several stores.',
  locale: 'en_US',
  lang: 'en',
  /** Public contact address (the owner's own inbox). */
  email: 'gyaniexpert@gmail.com',
  /** The person who runs the site (shown in the privacy policy, terms and about page). */
  owner: { name: 'Manish Joshi', country: 'India' },
  /** Logo mark (made with logofa.st). After changing it, run node scripts/generate-icons.mjs. */
  logo: '/logo.svg',
  ogDefault: '/og-default.png',
  /** Search engine ownership tags (public values; emitted as <meta> on every page). */
  verification: {
    google: 'OCeLRETqKlbctsAHuI5urehv6p5adKHU24KCPPpSEtQ',
    bing: 'F87C1054779CF952953EEA92B881B9B7',
    // Impact (GlassesUSA, Zenni): Impact checks a `value` attribute, not `content`.
    impact: '24ab2561-fb38-4e53-8cf4-2f5caa1cfefa',
  },
  /** Social profiles for Organization schema "sameAs". Add when they exist. */
  sameAs: [] as string[],
  /** Author shown on articles and tool pages. */
  author: { name: 'Manish Joshi', url: '/about/' },
  /** Guide author box at the end of each guide. */
  guideAuthor: {
    name: 'Manish Joshi',
    role: 'Founder of FitMyFrames',
    bio: 'Manish builds the FitMyFrames tools and writes the guides. Manish is not an optician or eye doctor, so every health figure in a guide links to its published source, and the guides are general information, not medical advice.',
    url: '/about/',
  },
  /** Date the site went live. */
  launched: '2026-12-06',
} as const;

export type Site = typeof site;
