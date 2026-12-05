import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faq = z.object({ q: z.string(), a: z.string() });
const source = z.object({
  title: z.string(),
  url: z.url(),
  publisher: z.string().optional(),
  note: z.string().optional(),
});
const seo = {
  /** <title> – must stay under 60 characters */
  title: z.string().max(60),
  /** meta description – must stay under 155 characters */
  description: z.string().max(155),
  h1: z.string(),
  /** GEO: the direct 1–2 sentence answer shown first on the page */
  answer: z.string(),
  eyebrow: z.string().optional(),
  keywords: z.object({ main: z.string(), support: z.array(z.string()).default([]) }).optional(),
  faq: z.array(faq).default([]),
  sources: z.array(source).default([]),
  published: z.coerce.date(),
  updated: z.coerce.date(),
  lang: z.string().default('en'),
  noindex: z.boolean().default(false),
};

/** Copy for every tool, data and static page (rendered below the tool). */
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    howto: z
      .object({
        name: z.string(),
        description: z.string(),
        totalTime: z.string().optional(),
        tools: z.array(z.string()).default([]),
        steps: z.array(z.object({ name: z.string(), text: z.string() })),
      })
      .optional(),
  }),
});

export const SHAPE_IDS = ['oval', 'round', 'square', 'oblong', 'heart', 'diamond', 'triangle'] as const;
export const FRAME_SHAPES = [
  'rectangle',
  'square',
  'round',
  'oval',
  'cat-eye',
  'aviator',
  'browline',
  'geometric',
  'wayfarer',
  'rimless',
] as const;

const faceShapes = defineCollection({
  loader: glob({ base: './src/content/face-shapes', pattern: '*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    shape: z.enum(SHAPE_IDS),
    order: z.number(),
    similar: z.array(z.enum(SHAPE_IDS)).default([]),
  }),
});

const point = z.object({ x: z.number(), y: z.number() });

/**
 * Frames catalog. Seeded with clearly marked SAMPLE entries; replace with an affiliate feed
 * (see docs/frames-feed.md). Measurements in mm, price in `currency`.
 */
const frames = defineCollection({
  loader: file('src/content/frames/frames.json'),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string(),
    store: z.string(),
    url: z.url(),
    affiliate_url: z.union([z.url(), z.literal('')]).default(''),
    price: z.number().nonnegative(),
    currency: z.string().length(3),
    lens_width: z.number().min(30).max(66),
    bridge: z.number().min(10).max(28),
    temple: z.number().min(110).max(160),
    total_width: z.number().min(100).max(170).nullable().default(null),
    lens_height: z.number().min(20).max(65).nullable().default(null),
    shape: z.enum(FRAME_SHAPES),
    material: z.enum(['acetate', 'metal', 'titanium', 'plastic', 'mixed', 'tr90']),
    gender: z.enum(['unisex', 'women', 'men', 'kids']),
    image: z.string().default(''),
    image_alt: z.string().default(''),
    image_license_note: z.string().default(''),
    sample: z.boolean().default(false),
    /**
     * Try-on metadata for a clean front-view product image (docs/try-on-assets.md). Leave null
     * until the store's program allows the image and it has been prepared; the try-on then
     * shows the closest drawn style at this frame's size.
     */
    try_on: z
      .object({
        image: z.string().regex(/^\/[^/]/, 'same-origin path, e.g. /tryon/frame-id.png'),
        imageWidthPx: z.number().positive(),
        imageHeightPx: z.number().positive(),
        bridgeAnchor: point,
        lensCenters: z.tuple([point, point]),
        templeAnchors: z.tuple([point, point]),
        tryOnReady: z.boolean(),
      })
      .nullable()
      .default(null),
  }),
});

export const collections = { pages, faceShapes, frames };
