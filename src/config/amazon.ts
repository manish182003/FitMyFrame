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

/**
 * Specific Amazon products picked by the owner (SiteStripe links, 2026-12-06). Names are taken
 * from the words in Amazon's own product URL and shortened; they are not reviews. No images or
 * prices: Amazon only allows those when Amazon serves them (Creators API, after qualifying sales).
 * `style` only picks the drawing on the card, which is labeled as an illustration.
 * `lens` is set only when the listing itself states it.
 */
export type AmazonProductKind = 'reading' | 'blue-light' | 'sun-reader' | 'designer' | 'protective';

export interface AmazonProduct {
  asin: string;
  name: string;
  brand: string;
  kind: AmazonProductKind;
  style: 'rectangle' | 'rimless' | 'aviator';
  lens?: number;
  /** Shown under scan results (first 3). */
  featured?: boolean;
}

export const AMAZON_PRODUCT_KIND_LABELS: Record<AmazonProductKind, string> = {
  reading: 'Reading glasses',
  'blue-light': 'Blue light / computer',
  'sun-reader': 'Reading sunglasses',
  designer: 'Designer frame',
  protective: 'Protective glasses',
};

export const AMAZON_PRODUCTS: readonly AmazonProduct[] = [
  {
    asin: 'B0047H2DP2',
    featured: true,
    brand: 'Versace',
    name: 'Versace VE1175B eyeglasses, gold',
    kind: 'designer',
    style: 'rectangle',
    lens: 53,
  },
  {
    asin: 'B08GQCXT6J',
    featured: true,
    brand: 'FEIVSN',
    name: 'FEIVSN rimless lightweight eyeglasses',
    kind: 'reading',
    style: 'rimless',
  },
  {
    asin: 'B08TLRM5BV',
    brand: 'SIGVAN',
    name: 'SIGVAN blue light blocking reading glasses, multicolour',
    kind: 'blue-light',
    style: 'rectangle',
  },
  {
    asin: 'B09CT58CSP',
    featured: true,
    brand: 'SIGVAN',
    name: 'SIGVAN blue light blocking reading glasses, tortoiseshell',
    kind: 'blue-light',
    style: 'rectangle',
  },
  {
    asin: 'B0DYXXKPWS',
    brand: 'YMRFW',
    name: 'YMRFW blue light blocking computer glasses',
    kind: 'blue-light',
    style: 'rectangle',
  },
  {
    asin: 'B0C1VFZ2BZ',
    brand: 'Kerecsen',
    name: 'Kerecsen blue light blocking computer glasses',
    kind: 'blue-light',
    style: 'rectangle',
  },
  {
    asin: 'B0B5K7R2TD',
    brand: 'Kerecsen',
    name: 'Kerecsen fashion reading glasses',
    kind: 'reading',
    style: 'rectangle',
  },
  {
    asin: 'B0FQNPYKB5',
    brand: 'NORPERWIS',
    name: 'NORPERWIS reading glasses',
    kind: 'reading',
    style: 'rectangle',
  },
  {
    asin: 'B09Z2985VT',
    brand: 'Readers',
    name: 'Spring-hinge blue light blocking readers',
    kind: 'blue-light',
    style: 'rectangle',
  },
  {
    asin: 'B0CMDB38HG',
    brand: 'Yexiya',
    name: 'Yexiya lightweight glasses with adjustable diopters',
    kind: 'reading',
    style: 'rectangle',
  },
  {
    asin: 'B09VXDCLNC',
    brand: 'Bifocal',
    name: 'Bifocal reading sunglasses for outdoors',
    kind: 'sun-reader',
    style: 'aviator',
  },
  {
    asin: 'B0CWKTFPH2',
    brand: 'TICONN',
    name: 'TICONN adjustable anti-fog protective glasses',
    kind: 'protective',
    style: 'rectangle',
  },
];

/** Standard Associates product link: amazon.com/dp/ASIN with our tag. */
export const amazonProductUrl = (asin: string): string => `${amazon.host}/dp/${asin}?tag=${amazon.tag}`;
