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
  /** Date the site's content was first published (update on launch day). */
  launched: '2026-12-05',
} as const;

export type Site = typeof site;
