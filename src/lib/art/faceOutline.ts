/**
 * Generates an SVG face silhouette from shape ratios (the same ratios the detector measures),
 * so diagrams and results speak one language. Pure string output – usable at build or runtime.
 */
import type { FaceRatios } from '../measure/faceShape';

interface Pt {
  x: number;
  y: number;
}

/** Closed Catmull-Rom spline through points → cubic Bézier path. */
function smoothPath(pts: Pt[], tension = 0.5): string {
  const n = pts.length;
  let d = `M${pts[0]!.x.toFixed(1)},${pts[0]!.y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % n]!;
    const p3 = pts[(i + 2) % n]!;
    const c1 = { x: p1.x + ((p2.x - p0.x) / 6) * tension * 2, y: p1.y + ((p2.y - p0.y) / 6) * tension * 2 };
    const c2 = { x: p2.x - ((p3.x - p1.x) / 6) * tension * 2, y: p2.y - ((p3.y - p1.y) / 6) * tension * 2 };
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

export interface OutlineGeometry {
  path: string;
  width: number;
  height: number;
  cx: number;
  top: number;
  chin: number;
  foreheadY: number;
  cheekY: number;
  jawY: number;
  forehead: number;
  cheek: number;
  jaw: number;
}

/** Face outline for a 200×260 viewBox. */
export function outlineFromRatios(r: FaceRatios): OutlineGeometry {
  const W = 200;
  const H = 260;
  const cx = W / 2;
  const cheek = 120;
  const len = Math.min(230, cheek * r.lengthRatio * 1.12);
  const top = (H - len) / 2;
  const chin = top + len;
  const forehead = cheek * r.foreheadRatio;
  const jaw = cheek * r.jawRatio;
  const chinW = jaw * r.chinRatio;
  const foreheadY = top + len * 0.17;
  const cheekY = top + len * 0.45;
  const jawY = top + len * 0.78;
  // Angular jaws keep the gonion corner sharp: pull the next point closer to the corner.
  const angular = Math.max(0, Math.min(1, (140 - r.jawAngle) / 25));
  const pts: Pt[] = [
    { x: cx, y: top },
    { x: cx + forehead * 0.36, y: top + len * 0.03 },
    { x: cx + forehead / 2, y: foreheadY },
    { x: cx + cheek / 2, y: cheekY },
    { x: cx + jaw / 2, y: jawY - angular * 6 },
    { x: cx + chinW / 2 + (jaw - chinW) * 0.12 * (1 - angular), y: chin - len * 0.05 },
    { x: cx, y: chin },
    { x: cx - chinW / 2 - (jaw - chinW) * 0.12 * (1 - angular), y: chin - len * 0.05 },
    { x: cx - jaw / 2, y: jawY - angular * 6 },
    { x: cx - cheek / 2, y: cheekY },
    { x: cx - forehead / 2, y: foreheadY },
    { x: cx - forehead * 0.36, y: top + len * 0.03 },
  ];
  return {
    path: smoothPath(pts, 0.5 - angular * 0.2),
    width: W,
    height: H,
    cx,
    top,
    chin,
    foreheadY,
    cheekY,
    jawY,
    forehead,
    cheek,
    jaw,
  };
}

/** Full SVG with optional measurement guides. `title` is used for the accessible name. */
export function faceOutlineSvg(
  r: FaceRatios,
  opts: { title: string; guides?: boolean; className?: string },
): string {
  const g = outlineFromRatios(r);
  const line = (x1: number, y1: number, x2: number, y2: number, label: string, cls: string) =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${cls}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
    `<text x="${(x2 + 4).toFixed(1)}" y="${(y2 + 4).toFixed(1)}" font-size="9" class="fill-current" font-family="var(--font-mono)">${label}</text>`;
  const guides = opts.guides
    ? `<g class="text-mute" stroke="currentColor">
      ${line(g.cx - g.forehead / 2, g.foreheadY, g.cx + g.forehead / 2, g.foreheadY, 'F', '')}
      ${line(g.cx - g.cheek / 2, g.cheekY, g.cx + g.cheek / 2, g.cheekY, 'C', '')}
      ${line(g.cx - g.jaw / 2, g.jawY, g.cx + g.jaw / 2, g.jawY, 'J', '')}
      ${line(g.cx, g.top, g.cx, g.chin, 'L', '')}
    </g>`
    : '';
  const id = `t-${Math.random().toString(36).slice(2, 8)}`;
  return `<svg viewBox="0 0 ${g.width} ${g.height}" role="img" aria-labelledby="${id}" class="${opts.className ?? ''}" xmlns="http://www.w3.org/2000/svg"><title id="${id}">${opts.title}</title><path d="${g.path}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="2"/>${guides}</svg>`;
}
