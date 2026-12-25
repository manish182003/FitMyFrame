import type { FrameStyle } from '../data/shapeAdvice';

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
 * Specific Amazon products picked by the owner (SiteStripe links, 2026-12-06 and 2026-12-25).
 * Names are taken from the words in Amazon's own product URL and shortened; they are not
 * reviews. No images or prices: Amazon only allows those when Amazon serves them (Creators API,
 * after qualifying sales). `style` only picks the drawing on the card, which is labeled as an
 * illustration. `lens` is set only when the listing itself states it.
 */
export type AmazonProductKind =
  'designer' | 'sunglasses' | 'reading' | 'blue-light' | 'sun-reader' | 'protective';

export interface AmazonProduct {
  asin: string;
  name: string;
  brand: string;
  kind: AmazonProductKind;
  style: FrameStyle;
  lens?: number;
  /** Shown under scan results (first 3). */
  featured?: boolean;
}

export const AMAZON_PRODUCT_KIND_LABELS: Record<AmazonProductKind, string> = {
  designer: 'Designer frame',
  sunglasses: 'Sunglasses',
  reading: 'Reading glasses',
  'blue-light': 'Blue light / computer',
  'sun-reader': 'Reading sunglasses',
  protective: 'Protective glasses',
};

export const AMAZON_PRODUCTS: readonly AmazonProduct[] = [
  // Owner picks, 2026-12-25 (listed first, in the owner's order).
  {
    asin: 'B01BNLW2Q4',
    featured: true,
    brand: 'Ray-Ban',
    name: 'Ray-Ban RX7075 eyeglasses, black on clear',
    kind: 'designer',
    style: 'rectangle',
  },
  {
    asin: 'B0CNQ555M4',
    brand: 'Ray-Ban',
    name: 'Ray-Ban RB4165 Justin classic sunglasses',
    kind: 'sunglasses',
    style: 'wayfarer',
  },
  {
    asin: 'B07DS8668R',
    brand: 'Pro Acme',
    name: 'Pro Acme classic aviator sunglasses',
    kind: 'sunglasses',
    style: 'aviator',
  },
  {
    asin: 'B0CNQ61S3L',
    brand: 'Ray-Ban',
    name: 'Ray-Ban RB3663 square sunglasses',
    kind: 'sunglasses',
    style: 'square',
  },
  {
    asin: 'B0BYCSC2J4',
    brand: 'Versace',
    name: 'Versace sunglasses, gold frame',
    kind: 'sunglasses',
    style: 'aviator',
  },
  {
    asin: 'B0DKZLD5DJ',
    brand: 'Versace',
    name: 'Versace VE1274 eyeglasses, gold',
    kind: 'designer',
    style: 'rectangle',
  },
  {
    asin: 'B09QKTZJT4',
    brand: 'Versace',
    name: 'Versace geometric sunglasses',
    kind: 'sunglasses',
    style: 'geometric',
  },
  {
    asin: 'B09D3SL8Y1',
    brand: 'Versace',
    name: 'Versace VE1274 eyeglasses, matte',
    kind: 'designer',
    style: 'rectangle',
  },
  {
    asin: 'B017AFV916',
    brand: 'Versace',
    name: 'Versace VE2166 sunglasses, gold',
    kind: 'sunglasses',
    style: 'square',
  },
  // Earlier picks (2026-12-06) that people clicked or that fill a gap.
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
    asin: 'B09CT58CSP',
    featured: true,
    brand: 'SIGVAN',
    name: 'SIGVAN blue light blocking reading glasses, tortoiseshell',
    kind: 'blue-light',
    style: 'rectangle',
  },
  {
    asin: 'B08GQCXT6J',
    brand: 'FEIVSN',
    name: 'FEIVSN rimless lightweight eyeglasses',
    kind: 'reading',
    style: 'rimless',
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
