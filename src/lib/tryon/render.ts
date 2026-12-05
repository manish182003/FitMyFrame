/**
 * Canvas renderer for the try-on (browser only). Draws the camera frame or photo, then the
 * temple arms and the frame front with the placement matrix. Nothing is uploaded or stored.
 */
import type { TryOnAsset } from './assets';
import type { Placement } from './placement';
import { STYLE_DEFS, type FrameGeometry, type TryOnColor } from './styles';

let tortoise: CanvasPattern | null | undefined;

/** A small, seeded tortoiseshell texture (same look every time). */
function tortoisePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (tortoise !== undefined) return tortoise;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  if (!g) return (tortoise = null);
  g.fillStyle = '#5b3517';
  g.fillRect(0, 0, 96, 96);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tones = ['#2a160a', '#3b1f0c', '#8a5320', '#b5772f', '#d39a48'];
  for (let i = 0; i < 70; i++) {
    g.fillStyle = tones[Math.floor(rnd() * tones.length)]!;
    g.globalAlpha = 0.35 + rnd() * 0.5;
    g.beginPath();
    g.ellipse(rnd() * 96, rnd() * 96, 3 + rnd() * 12, 2 + rnd() * 7, rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  tortoise = ctx.createPattern(c, 'repeat');
  // 96 px tile ≈ 12 mm on the frame
  tortoise?.setTransform(new DOMMatrix().scale(0.125));
  return tortoise;
}

const pathCache = new Map<string, Path2D>();
const path = (d: string): Path2D => {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    if (pathCache.size > 400) pathCache.clear();
    pathCache.set(d, p);
  }
  return p;
};

function rimPaint(ctx: CanvasRenderingContext2D, color: TryOnColor): string | CanvasPattern {
  if (color.id === 'tortoise') return tortoisePattern(ctx) ?? color.rim;
  return color.rim;
}

function drawGeometry(ctx: CanvasRenderingContext2D, g: FrameGeometry, color: TryOnColor): void {
  const acetate = g.kind === 'acetate';
  const metal = color.id === 'crystal' ? '#9ba2a9' : rimPaint(ctx, color);
  const lowerRim = color.metal ? color.rim : '#9ba2a9';

  // Lenses: faint tint plus a soft reflection.
  g.parts
    .filter((p) => p.role === 'lens')
    .forEach((p, i) => {
      const c = g.lensCenters[i] ?? g.lensCenters[0];
      ctx.fillStyle = 'rgba(175, 200, 225, 0.10)';
      ctx.fill(path(p.d));
      const grad = ctx.createLinearGradient(
        c.x - g.lensWidthMm / 2,
        c.y - g.lensHeightMm / 2,
        c.x + g.lensWidthMm * 0.1,
        c.y + g.lensHeightMm * 0.1,
      );
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(0.45, 'rgba(255,255,255,0.05)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fill(path(p.d));
    });

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  for (const p of g.parts) {
    if (p.role === 'lens') continue;
    let paint: string | CanvasPattern;
    if (p.role === 'brow') paint = color.metal ? '#1d1d1d' : rimPaint(ctx, color);
    else if (g.kind === 'rimless' && p.role === 'rim') paint = 'rgba(120,130,140,0.55)';
    else if (g.style === 'browline' && p.role === 'rim') paint = lowerRim;
    else if (acetate) paint = rimPaint(ctx, color);
    else paint = metal;
    ctx.strokeStyle = paint;
    ctx.lineWidth = p.width;
    ctx.stroke(path(p.d));
    if (color.id === 'crystal' && acetate && p.role === 'rim') {
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(80,90,100,0.55)';
      ctx.lineWidth = 0.3;
      ctx.stroke(path(p.d));
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
    }
  }
  // Metal highlight
  if (!acetate || color.metal) {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    for (const p of g.parts)
      if (p.role !== 'lens' && p.role !== 'brow' && g.kind !== 'rimless') {
        ctx.lineWidth = Math.max(0.25, p.width * 0.3);
        ctx.stroke(path(p.d));
      }
  }
  ctx.shadowColor = 'transparent';
}

export interface SceneFrame {
  asset: TryOnAsset;
  color: TryOnColor;
  image?: HTMLImageElement | null;
}

export interface DrawOptions {
  mirror: boolean;
  placement: Placement | null;
  frame: SceneFrame;
}

/** Draws source + glasses onto `canvas` (resized to the source). */
export function drawScene(
  canvas: HTMLCanvasElement,
  source: CanvasImageSource,
  width: number,
  height: number,
  opts: DrawOptions,
): void {
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (opts.mirror) ctx.setTransform(-1, 0, 0, 1, width, 0);
  ctx.drawImage(source, 0, 0, width, height);
  const pl = opts.placement;
  if (!pl) return;
  const { asset, color } = opts.frame;

  // Temple arms (image space), behind the front.
  const drawnAcetate = asset.kind === 'drawn' && asset.geometry.kind === 'acetate';
  const armColor =
    asset.kind !== 'drawn'
      ? '#2a2a2a'
      : color.id === 'tortoise'
        ? '#4a2a12'
        : color.id === 'crystal'
          ? drawnAcetate
            ? 'rgba(200,208,215,0.7)'
            : '#9ba2a9'
          : color.rim;
  const armWidth = Math.max(
    1.5,
    (asset.kind === 'drawn' ? Math.max(1.4, STYLE_DEFS[asset.geometry.style].rim) : 2.5) * pl.pxPerMm,
  );
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = armColor;
  ctx.lineWidth = armWidth;
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 4;
  for (const arm of [pl.arms.left, pl.arms.right]) {
    if (!arm) continue;
    ctx.beginPath();
    ctx.moveTo(arm[0].x, arm[0].y);
    ctx.lineTo(arm[1].x, arm[1].y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.transform(...pl.matrix);
  if (asset.kind === 'drawn') drawGeometry(ctx, asset.geometry, color);
  else if (opts.frame.image?.complete && opts.frame.image.naturalWidth) {
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    const r = asset.rect;
    ctx.drawImage(opts.frame.image, r.x, r.y, r.w, r.h);
  }
  ctx.restore();
}
