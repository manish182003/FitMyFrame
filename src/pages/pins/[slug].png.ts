/** Build-time Pinterest images (1000×1500) for face shape, best-glasses and style pages. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { pinImageFor } from '../../lib/seo/meta';
import { renderPin } from '../../lib/seo/og';
import { styleGuidePath } from '../../lib/seo/routes';
import { faceOutlineSvg } from '../../lib/art/faceOutline';
import { faceFrameMarkup } from '../../lib/art/faceFrame';
import { lookSvg } from '../../lib/art/hairArt';
import { PROTOTYPES } from '../../lib/measure/faceShape';
import { SHAPE_ADVICE } from '../../data/shapeAdvice';

const slugOf = (path: string) =>
  pinImageFor(path)
    .replace(/^\/pins\//, '')
    .replace(/\.png$/, '');
const wrap = (inner: string, vb: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;

export const getStaticPaths = (async () => {
  const out: { params: { slug: string }; props: { title: string; subtitle: string; art: string } }[] = [];
  for (const s of await getCollection('faceShapes')) {
    const label = SHAPE_ADVICE[s.data.shape].label;
    out.push({
      params: { slug: slugOf(`/face-shapes/${s.data.shape}/`) },
      props: {
        title: `${label} face shape`,
        subtitle: `${SHAPE_ADVICE[s.data.shape].summary} Glasses, hairstyles and how to tell.`,
        art: faceOutlineSvg(PROTOTYPES[s.data.shape], { title: `${label} face`, guides: true }),
      },
    });
  }
  for (const b of await getCollection('bestGlasses')) {
    const label = SHAPE_ADVICE[b.data.shape].label;
    out.push({
      params: { slug: slugOf(`/best-glasses-for-${b.data.shape}-face/`) },
      props: {
        title: `Best glasses for a ${label.toLowerCase()} face`,
        subtitle: `${b.data.styles.length} frame styles that suit a ${label.toLowerCase()} face – and the right size.`,
        art: wrap(faceFrameMarkup(b.data.shape, b.data.styles[0]!.style), '0 0 200 260'),
      },
    });
  }
  for (const g of await getCollection('styleGuides')) {
    const label = SHAPE_ADVICE[g.data.shape].label.toLowerCase();
    out.push({
      params: { slug: slugOf(styleGuidePath(g)) },
      props: {
        title: g.data.kind === 'hair' ? `Hairstyles for a ${label} face` : `Beard styles for a ${label} face`,
        subtitle: g.data.looks.map((l) => l.name).join(' · '),
        art: lookSvg(g.data.shape, g.data.kind, g.data.looks[0]!.id, { title: g.data.looks[0]!.name }),
      },
    });
  }
  return out;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderPin(String(props.title), String(props.subtitle), String(props.art));
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
