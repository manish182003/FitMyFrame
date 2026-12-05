/**
 * Affiliate store registry. Filled in later (Prompt-04) after programs approve the live site.
 * All stores start disabled with empty IDs: links then go to the plain store URL with
 * utm_source=fitmyframes (still rel="sponsored nofollow noopener", still disclosed).
 *
 * trackingTemplate placeholders:
 *   {url}      – the encoded product URL
 *   {rawUrl}   – the product URL unencoded
 *   {id}       – your publisher / affiliate ID
 *   {subId}    – our click reference (frame id), when the network supports it
 */
export type AffiliateNetwork = 'impact' | 'cj' | 'awin' | 'flexoffers' | 'shareasale' | 'direct' | 'none';

export interface AffiliateStore {
  id: string;
  name: string;
  homepage: string;
  network: AffiliateNetwork;
  /** Program signup page – fill in when applying (not verified yet). */
  programUrl: string;
  trackingTemplate: string;
  affiliateId: string;
  enabled: boolean;
  disclosureNote: string;
  /** Hosts whose product images we may show (only if the program allows it). */
  imageHosts: string[];
}

export const affiliates: AffiliateStore[] = [
  {
    id: 'eyebuydirect',
    name: 'EyeBuyDirect',
    homepage: 'https://www.eyebuydirect.com',
    network: 'none',
    programUrl: '',
    trackingTemplate: '',
    affiliateId: '',
    enabled: false,
    disclosureNote: 'We may earn a commission if you buy through EyeBuyDirect links.',
    imageHosts: [],
  },
  {
    id: 'zenni',
    name: 'Zenni Optical',
    homepage: 'https://www.zennioptical.com',
    network: 'impact',
    programUrl: '',
    trackingTemplate: '',
    affiliateId: '',
    enabled: false,
    disclosureNote: 'We may earn a commission if you buy through Zenni links.',
    imageHosts: [],
  },
  {
    id: 'glassesusa',
    name: 'GlassesUSA',
    homepage: 'https://www.glassesusa.com',
    network: 'cj',
    programUrl: '',
    trackingTemplate: '',
    affiliateId: '',
    enabled: false,
    disclosureNote: 'We may earn a commission if you buy through GlassesUSA links.',
    imageHosts: [],
  },
  {
    id: 'smartbuyglasses',
    name: 'SmartBuyGlasses',
    homepage: 'https://www.smartbuyglasses.com',
    network: 'cj',
    programUrl: '',
    trackingTemplate: '',
    affiliateId: '',
    enabled: false,
    disclosureNote: 'We may earn a commission if you buy through SmartBuyGlasses links.',
    imageHosts: [],
  },
  {
    id: 'warbyparker',
    name: 'Warby Parker',
    homepage: 'https://www.warbyparker.com',
    network: 'none',
    programUrl: '',
    trackingTemplate: '',
    affiliateId: '',
    enabled: false,
    disclosureNote: 'We may earn a commission if you buy through Warby Parker links.',
    imageHosts: [],
  },
];

export const storeById = (id: string): AffiliateStore | undefined => affiliates.find((s) => s.id === id);
