import { defineCollection } from 'astro:content';
import { AMAZON_PICK_IDS } from './config/amazon';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TRYON_STYLES } from './lib/tryon/styles';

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
  /** Short breadcrumb label (defaults to the H1). */
  crumb: z.string().optional(),
  /** Amazon text links shown near the end of the page (English only; src/config/amazon.ts). */
  amazon: z.array(z.enum(AMAZON_PICK_IDS)).default([]),
};

const howto = z
  .object({
    name: z.string(),
    description: z.string(),
    totalTime: z.string().optional(),
    tools: z.array(z.string()).default([]),
    steps: z.array(z.object({ name: z.string(), text: z.string() })),
  })
  .optional();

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

/** /best-glasses-for-{shape}-face/ – one entry per face shape. */
const bestGlasses = defineCollection({
  loader: glob({ base: './src/content/best-glasses', pattern: '*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    shape: z.enum(SHAPE_IDS),
    /** 5–7 recommended drawn styles, each with its own reason and size tip. */
    styles: z
      .array(z.object({ style: z.enum(TRYON_STYLES), why: z.string(), size: z.string() }))
      .min(5)
      .max(7),
    /** Style shown in the "less flattering" comparison figure. */
    avoid: z.object({ style: z.enum(TRYON_STYLES), why: z.string(), widthFactor: z.number().default(1) }),
  }),
});

/** /hairstyles-for-{shape}-face/ and /beard-styles-for-{shape}-face/. */
const styleGuides = defineCollection({
  loader: glob({ base: './src/content/style-guides', pattern: '*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    shape: z.enum(SHAPE_IDS),
    kind: z.enum(['hair', 'beard']),
    /** Styles drawn as original SVG illustrations (ids from src/lib/art/hairArt.ts). */
    looks: z
      .array(z.object({ id: z.string(), name: z.string(), text: z.string() }))
      .min(3)
      .max(6),
  }),
});

export const GUIDE_CATEGORIES = {
  'face-shape': 'Face shape',
  'pd-prescription': 'PD & prescription',
  'frame-fit': 'Frame fit',
  'buying-online': 'Buying glasses online',
} as const;

/**
 * Guides and articles. Entries with `permalink` live at a top-level URL (for example the PD
 * articles); the rest are served at /guides/<id>/.
 */
const guides = defineCollection({
  loader: glob({ base: './src/content/guides', pattern: '*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    category: z.enum(Object.keys(GUIDE_CATEGORIES) as [keyof typeof GUIDE_CATEGORIES]),
    permalink: z
      .string()
      .regex(/^\/[a-z0-9-]+\/$/)
      .optional(),
    /** Short teaser for cards and RSS (defaults to the description). */
    summary: z.string().optional(),
    /** Paths of related pages shown in the related-articles block. */
    related: z.array(z.string()).default([]),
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

/*
 * Translations (es, pt, de, fr, ja). One folder per kind and language, file names match the
 * English ids: src/content/i18n/pages/es/pd-meter.md → id "es/pd-meter". Same fields as English.
 */
const pagesI18n = defineCollection({
  loader: glob({ base: './src/content/i18n/pages', pattern: '*/*.{md,mdx}' }),
  schema: z.object({ ...seo, howto }),
});
const faceShapesI18n = defineCollection({
  loader: glob({ base: './src/content/i18n/face-shapes', pattern: '*/*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    shape: z.enum(SHAPE_IDS),
    order: z.number(),
    similar: z.array(z.enum(SHAPE_IDS)).default([]),
  }),
});
const bestGlassesI18n = defineCollection({
  loader: glob({ base: './src/content/i18n/best-glasses', pattern: '*/*.{md,mdx}' }),
  schema: z.object({
    ...seo,
    shape: z.enum(SHAPE_IDS),
    styles: z
      .array(z.object({ style: z.enum(TRYON_STYLES), why: z.string(), size: z.string() }))
      .min(5)
      .max(7),
    avoid: z.object({ style: z.enum(TRYON_STYLES), why: z.string(), widthFactor: z.number().default(1) }),
  }),
});

export const collections = {
  pages,
  faceShapes,
  frames,
  bestGlasses,
  styleGuides,
  guides,
  pagesI18n,
  faceShapesI18n,
  bestGlassesI18n,
};
