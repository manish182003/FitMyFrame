/**
 * Original illustration: a face outline for one shape (the detector's prototype ratios) wearing
 * one drawn frame style at real proportions. Returns SVG inner markup for a 200×260 viewBox.
 */
import { outlineFromRatios } from './faceOutline';
import { PROTOTYPES, type FaceShape } from '../measure/faceShape';
import { buildFrame, colorById, frameGeometryMarkup, STYLE_DEFS, type TryOnStyleId } from '../tryon/styles';
import { PUPIL_RAISE } from '../tryon/placement';

export function faceFrameMarkup(
  shape: FaceShape,
  style: TryOnStyleId,
  opts: { color?: string; widthFactor?: number } = {},
): string {
  const g = outlineFromRatios(PROTOTYPES[shape]);
  const len = g.chin - g.top;
  const eyeY = g.top + len * 0.4;
  // Face (cheekbone) width ≈ 138 mm drawn as `g.cheek` units.
  const s = (g.cheek / 138) * (opts.widthFactor ?? 1);
  const frame = buildFrame(style);
  const markup = frameGeometryMarkup(frame, colorById(opts.color ?? STYLE_DEFS[style].defaultColor));
  const ty = eyeY + PUPIL_RAISE * frame.lensHeightMm * s;
  const pupil = (31.5 * g.cheek) / 138;
  return `<path d="${g.path}" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="2"/>
<g fill="currentColor" opacity="0.75"><circle cx="${g.cx - pupil}" cy="${eyeY}" r="3.2"/><circle cx="${g.cx + pupil}" cy="${eyeY}" r="3.2"/></g>
<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.55"><path d="M${g.cx - pupil - 13},${eyeY - 18} q13,-6 26,0"/><path d="M${g.cx + pupil - 13},${eyeY - 18} q13,-6 26,0"/><path d="M${g.cx},${eyeY + 10} l-5,${len * 0.17} h9"/><path d="M${g.cx - 14},${eyeY + len * 0.3} q14,7 28,0"/></g>
<g transform="translate(${g.cx} ${ty}) scale(${s})">${markup}</g>`;
}
