/** HTML builders for tool results. Values are numbers or fixed labels – no user text. */
import { FACE_OVAL, LM, derotate, mid, type Point } from '../lib/measure/geometry';
import { explainRatios, type FaceMeasurements, type ShapeScore } from '../lib/measure/faceShape';
import type { PdResult } from '../lib/measure/pd';
import type { FrameSizeRecommendation } from '../lib/measure/frameSize';
import { SHAPE_ADVICE } from '../data/shapeAdvice';
import { frameSvg } from '../lib/art/frameArt';
import type { FitProfile } from '../lib/storage/fitProfile';
import type { UiKey } from '../i18n';
import { pageLang, t } from '../i18n/client';
import { localizeHref } from '../i18n/routes';

/** Internal link in the page's language. */
export const lhref = (path: string): string => localizeHref(path, pageLang());
const label = (s: string) => t(`shape.${s}` as UiKey);
const styleLabel = (s: string) => t(`style.${s}` as UiKey);

const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : '–');

/** Face outline drawn from the user's own (roll-corrected) landmarks with measurement lines. */
export function landmarkOutlineSvg(pxRaw: Point[], m: FaceMeasurements): string {
  if (pxRaw.length < 468) return '';
  const eR = pxRaw[LM.outerEyeR]!;
  const eL = pxRaw[LM.outerEyeL]!;
  const px = derotate(pxRaw, mid(eR, eL), Math.atan2(eL.y - eR.y, eL.x - eR.x)).map((p) => ({
    x: -p.x,
    y: p.y,
  })); // mirror = what you see
  const oval = FACE_OVAL.map((i) => px[i]!);
  const xs = oval.map((p) => p.x);
  const ys = oval.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const w = Math.max(...xs) - minX;
  const h = Math.max(...ys) - minY;
  const pad = 0.12 * w;
  const s = 220 / (w + 2 * pad);
  const T = (p: Point) => ({ x: (p.x - minX + pad) * s, y: (p.y - minY + pad) * s });
  const W = 220;
  const H = (h + 2 * pad) * s;
  const path =
    oval.map((p, k) => `${k ? 'L' : 'M'}${T(p).x.toFixed(1)},${T(p).y.toFixed(1)}`).join(' ') + ' Z';
  const seg = (a: number, b: number, label: string, value: string) => {
    const A = T(px[a]!);
    const B = T(px[b]!);
    return `<line x1="${A.x.toFixed(1)}" y1="${A.y.toFixed(1)}" x2="${B.x.toFixed(1)}" y2="${B.y.toFixed(1)}" stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.2"/><text x="${(Math.max(A.x, B.x) + 4).toFixed(1)}" y="${((A.y + B.y) / 2 + 3).toFixed(1)}" font-size="8" fill="currentColor" font-family="ui-monospace,monospace">${label} ${value}</text>`;
  };
  return `<svg viewBox="0 0 ${W + 60} ${H.toFixed(0)}" class="h-auto w-full max-w-xs text-ink" role="img" aria-label="${t('c.outlineAlt')}"><path d="${path}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.6"/><g class="text-mute">${seg(LM.foreheadR, LM.foreheadL, 'F', fmt(m.foreheadRatio))}${seg(LM.cheekR, LM.cheekL, 'C', '1.00')}${seg(LM.jawR, LM.jawL, 'J', fmt(m.jawRatio))}${seg(LM.top, LM.chin, 'L', fmt(m.lengthRatio))}</g></svg>`;
}

export function faceShapeResultHtml(
  scores: ShapeScore[],
  m: FaceMeasurements,
  outlineSvg: string,
  opts: { photo: boolean },
): string {
  const top = scores[0]!;
  const second = scores[1]!;
  const advice = SHAPE_ADVICE[top.shape];
  const topLabel = label(top.shape);
  const bars = scores
    .map(
      (s) => `<li class="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3 text-sm">
        <span class="${s === top ? 'font-medium text-ink' : 'text-body'}">${label(s.shape)}</span>
        <span class="h-2 overflow-hidden rounded-full bg-soft"><span class="block h-full rounded-full ${s === top ? 'bg-primary' : 'bg-hairline-strong'}" style="width:${Math.max(2, s.score).toFixed(0)}%"></span></span>
        <span class="text-right font-mono text-xs text-mute">${s.score.toFixed(0)}%</span></li>`,
    )
    .join('');
  const why = explainRatios(m)
    .map((x) => `<li>${t(x as UiKey)}</li>`)
    .join('');
  const frames = advice.best
    .slice(0, 4)
    .map(
      (f) =>
        `<li class="rounded-md border border-hairline p-3 text-center">${frameSvg(f, { title: t('c.framesOf', { style: styleLabel(f) }), className: 'mx-auto h-10 w-full text-ink' })}<span class="mt-1 block text-xs font-medium text-ink">${styleLabel(f)}</span></li>`,
    )
    .join('');
  const close = top.score - second.score < 15;
  return `
  <div class="grid gap-8 md:grid-cols-[1fr_16rem]">
    <div>
      <p class="eyebrow">${t('c.yourShape')}</p>
      <p class="mt-2 text-display-sm text-ink" data-result-shape="${top.shape}">${topLabel}</p>
      <p class="mt-1 text-body">${t('c.runnerUp')} <strong class="text-ink">${label(second.shape)}</strong> (${second.score.toFixed(0)}%)${close ? ` – ${t('c.closeCall')}` : ''}</p>
      ${opts.photo ? `<p class="mt-2 text-sm text-mute">${t('c.fromPhoto')}</p>` : ''}
      <ul class="mt-4 list-disc space-y-1 pl-5 text-sm text-body">${why}</ul>
      <h3 class="mt-6 text-heading-md">${t('c.allShapes')}</h3>
      <ol class="mt-3 space-y-2">${bars}</ol>
    </div>
    <figure class="text-center">
      ${outlineSvg}
      <figcaption class="mt-2 text-xs text-mute">${t('c.ratiosCaption')}</figcaption>
    </figure>
  </div>
  <div class="mt-8 overflow-x-auto">
    <table class="w-full text-left text-sm">
      <caption class="sr-only">${t('c.measCaption')}</caption>
      <thead class="text-mute"><tr><th class="py-2 font-medium">${t('c.thMeasure')}</th><th class="py-2 font-medium">${t('c.thValue')}</th><th class="py-2 font-medium">${t('c.thMeans')}</th></tr></thead>
      <tbody class="divide-y divide-hairline text-body">
        <tr><td class="py-2">${t('c.mLen')}</td><td class="font-mono">${fmt(m.lengthRatio)}</td><td>${t('c.mLenMeans')}</td></tr>
        <tr><td class="py-2">${t('c.mFore')}</td><td class="font-mono">${fmt(m.foreheadRatio)}</td><td>${t('c.mForeMeans')}</td></tr>
        <tr><td class="py-2">${t('c.mJaw')}</td><td class="font-mono">${fmt(m.jawRatio)}</td><td>${t('c.mJawMeans')}</td></tr>
        <tr><td class="py-2">${t('c.mChin')}</td><td class="font-mono">${fmt(m.chinRatio)}</td><td>${t('c.mChinMeans')}</td></tr>
        <tr><td class="py-2">${t('c.mAngle')}</td><td class="font-mono">${fmt(m.jawAngle, 0)}°</td><td>${t('c.mAngleMeans')}</td></tr>
      </tbody>
    </table>
  </div>
  <div class="mt-8 rounded-md border border-hairline p-5">
    <h3 class="text-heading-md">${t('c.suitTitle', { shape: topLabel })}</h3>
    <p class="mt-1 text-sm text-body">${t(`shape.${top.shape}.why` as UiKey)}</p>
    <ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">${frames}</ul>
    <div class="mt-5 flex flex-wrap gap-3">
      <a href="${lhref(`/face-shapes/${top.shape}/`)}" class="inline-flex h-10 items-center rounded-pill border border-hairline-strong px-5 text-sm font-medium text-ink hover:bg-soft">${t('c.shapeGuide', { shape: topLabel })}</a>
      <a href="${lhref('/frames/')}?shape=${top.shape}" class="inline-flex h-10 items-center rounded-pill bg-primary px-5 text-sm font-medium text-on-primary hover:opacity-90">${t('c.seeFrames')}</a>
    </div>
  </div>`;
}

export function pdResultHtml(r: PdResult): string {
  const warn: string[] = [];
  if (r.warnings.includes('implausible'))
    warn.push(t(r.mode === 'child' ? 'c.warnRangeChild' : 'c.warnRangeAdult'));
  if (r.warnings.includes('unsteady')) warn.push(t('c.warnUnsteady'));
  if (r.warnings.includes('too-far')) warn.push(t('c.warnFar'));
  if (r.warnings.includes('too-close')) warn.push(t('c.warnClose'));
  if (r.warnings.includes('child')) warn.push(t('c.warnChild'));
  return `
  <div class="grid gap-6 sm:grid-cols-3">
    <div class="sm:col-span-3">
      <p class="eyebrow">${t('c.yourPd')}</p>
      <p class="mt-2 flex flex-wrap items-baseline gap-x-3"><span class="text-display text-ink" data-result-pd="${r.pd}">${r.pd} mm</span><span class="font-mono text-body">±${r.rangeMm} mm</span></p>
      <p class="mt-2"><span class="inline-flex items-center rounded-pill border border-hairline bg-soft px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide text-body">${t(`c.conf.${r.confidence}` as UiKey)}</span>
      <span class="ml-2 text-sm text-mute">${t('c.pdMeta', { used: r.framesUsed, total: r.framesTotal, cm: Math.round(r.distanceMm / 10) })} · ${t(r.source === 'card' ? 'c.cardScale' : 'c.irisScale')}</span></p>
    </div>
    <div class="rounded-md border border-hairline p-4"><p class="text-sm text-mute">${t('c.dualPd')}</p><p class="mt-1 text-heading-md font-mono">${r.rightPd} / ${r.leftPd}</p><p class="mt-1 text-xs text-mute">${t('c.dualNote')}</p></div>
    <div class="rounded-md border border-hairline p-4"><p class="text-sm text-mute">${t('c.nearPd')}</p><p class="mt-1 text-heading-md font-mono">${r.nearPd} mm</p><p class="mt-1 text-xs text-mute">${t('c.nearNote')}</p></div>
    <div class="rounded-md border border-hairline p-4"><p class="text-sm text-mute">${t('c.distPd')}</p><p class="mt-1 text-heading-md font-mono">${r.pd} mm</p><p class="mt-1 text-xs text-mute">${t('c.distNote')}</p></div>
  </div>
  ${warn.length ? `<ul class="mt-5 space-y-1 rounded-md border border-warning/30 bg-warning-soft p-4 text-sm text-ink">${warn.map((w) => `<li>${w}</li>`).join('')}</ul>` : ''}`;
}

export function frameRecHtml(rec: FrameSizeRecommendation): string {
  const row = (label: string, r: { min: number; max: number }) =>
    `<div class="rounded-md border border-hairline p-3"><dt class="text-xs text-mute">${label}</dt><dd class="mt-1 font-mono text-ink">${r.min}–${r.max} mm</dd></div>`;
  return `<dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
    <div class="rounded-md border border-hairline p-3"><dt class="text-xs text-mute">${t('c.size')}</dt><dd class="mt-1 font-mono text-ink" data-result-size="${rec.size}">${t(`c.size.${rec.size}` as UiKey)}</dd></div>
    ${row(t('c.totalWidth'), rec.total)}${row(t('c.lensWidth'), rec.lens)}${row(t('c.bridge'), rec.bridge)}${row(t('c.temple'), rec.temple)}
  </dl>`;
}

export function fitProfileHtml(p: FitProfile): string {
  const items: string[] = [];
  if (p.faceShape)
    items.push(
      `<div><dt class="text-xs text-mute">${t('c.faceShape')}</dt><dd class="mt-1 font-medium text-ink"><a class="underline underline-offset-4" href="${lhref(`/face-shapes/${p.faceShape.top}/`)}">${label(p.faceShape.top)}</a>${p.faceShape.runnerUp ? ` <span class="text-sm text-mute">/ ${label(p.faceShape.runnerUp)}</span>` : ''}</dd></div>`,
    );
  if (p.pd)
    items.push(
      `<div><dt class="text-xs text-mute">PD</dt><dd class="mt-1 font-mono text-ink">${p.pd.pd} mm <span class="text-xs text-mute">±${p.pd.rangeMm}</span></dd></div>`,
      `<div><dt class="text-xs text-mute">${t('c.dualPdShort')}</dt><dd class="mt-1 font-mono text-ink">${p.pd.rightPd} / ${p.pd.leftPd}</dd></div>`,
      `<div><dt class="text-xs text-mute">${t('c.nearPdShort')}</dt><dd class="mt-1 font-mono text-ink">${p.pd.nearPd} mm</dd></div>`,
    );
  if (p.faceWidthMm)
    items.push(
      `<div><dt class="text-xs text-mute">${t('c.faceWidth')}</dt><dd class="mt-1 font-mono text-ink">~${Math.round(p.faceWidthMm)} mm</dd></div>`,
    );
  if (p.frame)
    items.push(
      `<div><dt class="text-xs text-mute">${t('c.frameSize')}</dt><dd class="mt-1 font-mono text-ink">${p.frame.size} · ${p.frame.total.min}–${p.frame.total.max} mm</dd></div>`,
      `<div><dt class="text-xs text-mute">${t('c.lbt')}</dt><dd class="mt-1 font-mono text-ink">${p.frame.lens.target}-${p.frame.bridge.target}-${p.frame.temple.target}</dd></div>`,
    );
  return `<dl class="grid grid-cols-2 gap-4 sm:grid-cols-3">${items.join('')}</dl>`;
}
