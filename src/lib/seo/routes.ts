/** Every indexable page with its OG title – used by OG image generation and llms.txt. */
import { getCollection } from 'astro:content';

export interface RouteInfo {
  path: string;
  title: string;
  description: string;
  kind: 'tool' | 'guide' | 'data' | 'legal';
}

const PAGE_PATHS: Record<string, { path: string; kind: RouteInfo['kind'] }> = {
  home: { path: '/', kind: 'tool' },
  'face-shape-detector': { path: '/face-shape-detector/', kind: 'tool' },
  'pd-meter': { path: '/pd-meter/', kind: 'tool' },
  'pd-ruler': { path: '/pd-ruler/', kind: 'tool' },
  'glasses-size-calculator': { path: '/glasses-size-calculator/', kind: 'tool' },
  frames: { path: '/frames/', kind: 'tool' },
  'try-on': { path: '/try-on/', kind: 'tool' },
  'face-shape-chart': { path: '/face-shape-chart/', kind: 'guide' },
  'average-pupillary-distance': { path: '/average-pupillary-distance/', kind: 'data' },
  about: { path: '/about/', kind: 'legal' },
  contact: { path: '/contact/', kind: 'legal' },
  privacy: { path: '/privacy/', kind: 'legal' },
  terms: { path: '/terms/', kind: 'legal' },
  'affiliate-disclosure': { path: '/affiliate-disclosure/', kind: 'legal' },
  'medical-disclaimer': { path: '/medical-disclaimer/', kind: 'legal' },
};

export async function allRoutes(): Promise<RouteInfo[]> {
  const pages = await getCollection('pages');
  const shapes = await getCollection('faceShapes');
  const out: RouteInfo[] = [];
  for (const p of pages) {
    const m = PAGE_PATHS[p.id];
    if (m) out.push({ path: m.path, title: p.data.h1, description: p.data.description, kind: m.kind });
  }
  for (const s of shapes.sort((a, b) => a.data.order - b.data.order))
    out.push({
      path: `/face-shapes/${s.data.shape}/`,
      title: s.data.h1,
      description: s.data.description,
      kind: 'guide',
    });
  return out;
}
