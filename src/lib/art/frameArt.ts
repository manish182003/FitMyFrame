/** Original front-view frame drawings (no product photos needed). Returns SVG markup. */
import type { FrameStyle } from '../../data/shapeAdvice';

/** Left lens (wearer's right), outer edge on the left. The right lens is a mirror. */
function lens(style: FrameStyle): string {
  const cx = 54;
  const y = 40;
  switch (style) {
    case 'round':
      return `<circle cx="${cx}" cy="${y}" r="24"/>`;
    case 'oval':
      return `<ellipse cx="${cx}" cy="${y}" rx="28" ry="20"/>`;
    case 'square':
      return `<rect x="${cx - 25}" y="${y - 24}" width="50" height="48" rx="5"/>`;
    case 'rectangle':
      return `<rect x="${cx - 29}" y="${y - 18}" width="58" height="36" rx="5"/>`;
    case 'wayfarer':
      return `<path d="M${cx - 31},${y - 22} L${cx + 27},${y - 18} L${cx + 24},${y + 16} Q${cx},${y + 22} ${cx - 25},${y + 16} Z"/>`;
    case 'cat-eye':
      return `<path d="M${cx + 26},${y - 16} Q${cx},${y - 22} ${cx - 32},${y - 24} Q${cx - 30},${y + 4} ${cx - 16},${y + 16} Q${cx + 4},${y + 24} ${cx + 22},${y + 10} Q${cx + 28},${y - 2} ${cx + 26},${y - 16} Z"/>`;
    case 'aviator':
      return `<path d="M${cx - 28},${y - 18} L${cx + 26},${y - 18} Q${cx + 28},${y + 4} ${cx + 14},${y + 20} Q${cx - 6},${y + 30} ${cx - 22},${y + 18} Q${cx - 32},${y + 4} ${cx - 28},${y - 18} Z"/>`;
    case 'browline':
      return `<path d="M${cx - 29},${y - 18} L${cx + 28},${y - 18}" stroke-width="7"/><path d="M${cx - 27},${y - 14} Q${cx - 26},${y + 22} ${cx},${y + 22} Q${cx + 26},${y + 22} ${cx + 27},${y - 14}" stroke-width="1.5"/>`;
    case 'geometric':
      return `<path d="M${cx - 14},${y - 22} L${cx + 14},${y - 22} L${cx + 27},${y} L${cx + 14},${y + 22} L${cx - 14},${y + 22} L${cx - 27},${y} Z"/>`;
    case 'rimless':
      return `<rect x="${cx - 27}" y="${y - 19}" width="54" height="38" rx="12" stroke-dasharray="3 3" stroke-width="1.5"/>`;
  }
}

export function frameSvg(style: FrameStyle, opts: { title: string; className?: string }): string {
  const id = `f-${Math.random().toString(36).slice(2, 8)}`;
  const half = `${lens(style)}<path d="M24,${style === 'browline' ? 22 : 30} L6,26"/>`;
  const bridge = style === 'rimless' ? 'M86,36 Q100,28 114,36' : 'M83,34 Q100,24 117,34';
  return (
    `<svg viewBox="0 0 200 80" role="img" aria-labelledby="${id}" class="${opts.className ?? ''}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">` +
    `<title id="${id}">${opts.title}</title>${half}<g transform="translate(200 0) scale(-1 1)">${half}</g><path d="${bridge}"/></svg>`
  );
}
