/** Standalone, embeddable face-shape chart (fixed colours so it works on any site). */
import { SHAPES, PROTOTYPES } from '../measure/faceShape';
import { SHAPE_ADVICE } from '../../data/shapeAdvice';
import { outlineFromRatios } from './faceOutline';

export function faceShapeChartSvg(): string {
  const cell = 200;
  const cols = 4;
  const rows = 2;
  const W = cell * cols;
  const H = cell * rows + 70;
  const items = SHAPES.map((s, i) => {
    const g = outlineFromRatios(PROTOTYPES[s]);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = col * cell + (row === 1 ? cell / 2 : 0);
    const y = 50 + row * cell;
    return `<g transform="translate(${x + 40} ${y}) scale(0.6)"><path d="${g.path}" fill="#f2f2f2" stroke="#171717" stroke-width="3"/></g><text x="${x + cell / 2}" y="${y + 178}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#171717">${SHAPE_ADVICE[s].label}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Face shape chart: oval, round, square, oblong, heart, diamond and triangle face outlines"><rect width="100%" height="100%" fill="#ffffff"/><text x="${W / 2}" y="32" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#171717">The 7 face shapes</text>${items}<text x="${W - 12}" y="${H - 12}" text-anchor="end" font-family="Arial, sans-serif" font-size="12" fill="#4d4d4d">fitmyframes.com/face-shape-chart</text></svg>`;
}
