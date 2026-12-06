/**
 * Amazon Associates (US). Text links only: Amazon's Operating Agreement does not allow its
 * product images or prices on our site unless Amazon serves them (SiteStripe/Creators API),
 * and links must point straight at amazon.com – no /go/ redirect that hides the destination.
 * Every page with these links shows "As an Amazon Associate I earn from qualifying purchases."
 *
 * Links are search-result links with our tag (allowed by the Associates link formats).
 */
export const amazon = {
  enabled: true,
  /** Public tracking ID from affiliate-program.amazon.com (not a secret). */
  tag: 'fitmyframes-20',
  host: 'https://www.amazon.com',
  disclosure: 'As an Amazon Associate I earn from qualifying purchases.',
} as const;

export const AMAZON_PICKS = {
  'pd-ruler': {
    label: 'Pupillary distance (PD) rulers',
    query: 'pupillary distance ruler',
    why: 'A millimeter PD ruler is the simplest tool for measuring with a mirror or a helper.',
  },
  'reading-glasses': {
    label: 'Reading glasses',
    query: 'reading glasses',
    why: 'Ready-made readers have the same power in both lenses and a fixed PD – fine for many people with no astigmatism.',
  },
  'glasses-case': {
    label: 'Hard glasses cases',
    query: 'hard eyeglass case',
    why: 'A hard case keeps the frame from bending, which is what knocks a good fit out of shape.',
  },
  'cleaning-kit': {
    label: 'Lens cleaning kits',
    query: 'eyeglass lens cleaning kit microfiber',
    why: 'Microfiber cloth and lens spray – safer for coatings than a shirt or paper towel.',
  },
  'repair-kit': {
    label: 'Eyeglass repair kits',
    query: 'eyeglass repair kit screwdriver',
    why: 'Tiny screwdrivers for tightening loose hinges and temples at home.',
  },
  'nose-pads': {
    label: 'Replacement and stick-on nose pads',
    query: 'eyeglass nose pads',
    why: 'Softer or thicker pads can stop glasses sliding down or sitting too low.',
  },
  'temple-grips': {
    label: 'Anti-slip temple grips',
    query: 'eyeglass anti slip ear grips',
    why: 'Silicone sleeves on the arms help loose glasses stay put behind the ears.',
  },
} as const;

export type AmazonPickId = keyof typeof AMAZON_PICKS;
export const AMAZON_PICK_IDS = Object.keys(AMAZON_PICKS) as [AmazonPickId, ...AmazonPickId[]];

export const amazonSearchUrl = (query: string): string =>
  `${amazon.host}/s?k=${encodeURIComponent(query).replace(/%20/g, '+')}&tag=${amazon.tag}`;
