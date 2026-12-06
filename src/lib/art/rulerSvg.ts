/**
 * True-size printable PD ruler (units are millimeters via the viewBox + width/height in mm).
 * Print at 100% / "Actual size" and check the 50 mm line with any ruler or a bank card.
 */
export const RULER_LABELS = {
  alt: 'Printable pupillary distance ruler with a 50 millimeter print-scale check line and a bank card outline',
  title: 'FitMyFrames PD ruler (mm)',
  cut: 'Cut along the dashed line. Hold the zero under the center of one pupil, read the center of the other.',
  start: '0 – start here',
  check: 'Print-scale check',
  must: 'This line must measure exactly 50 mm (5.0 cm).',
  reprint: 'If it doesn’t, print again with scale set to 100% / “Actual size” (not “Fit to page”).',
  card: 'Card check',
  cardText: 'A bank card is 85.6 mm wide (ISO/IEC 7810 ID-1). Its long edge should match this line:',
  cardLine: '← 85.6 mm: lay a card on this line',
  url: 'fitmyframes.com/pd-ruler',
};
export type RulerLabels = typeof RULER_LABELS;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function pdRulerSvg(opts: { forScreen?: boolean; labels?: RulerLabels } = {}): string {
  const L = opts.labels ?? RULER_LABELS;
  const W = 180;
  const H = 120;
  const x0 = 15;
  const len = 100; // 0–100 mm scale
  const ticks: string[] = [];
  for (let mm = 0; mm <= len; mm++) {
    const x = x0 + mm;
    const h = mm % 10 === 0 ? 8 : mm % 5 === 0 ? 5.5 : 3.5;
    ticks.push(
      `<line x1="${x}" y1="20" x2="${x}" y2="${20 + h}" stroke="#000" stroke-width="${mm % 10 === 0 ? 0.3 : 0.18}"/>`,
    );
    if (mm % 10 === 0)
      ticks.push(
        `<text x="${x}" y="33" font-size="3" text-anchor="middle" font-family="Arial, sans-serif">${mm}</text>`,
      );
  }
  const size = opts.forScreen ? '' : ` width="${W}mm" height="${H}mm"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${size} role="img" aria-label="${esc(L.alt)}">
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="#fff" stroke="#999" stroke-width="0.2" stroke-dasharray="2 1"/>
<text x="${x0}" y="10" font-size="4.2" font-family="Arial, sans-serif" font-weight="bold">${esc(L.title)}</text>
<text x="${x0}" y="15" font-size="2.6" font-family="Arial, sans-serif">${esc(L.cut)}</text>
<rect x="${x0 - 2}" y="18" width="${len + 4}" height="18" fill="none" stroke="#000" stroke-width="0.25"/>
${ticks.join('')}
<line x1="${x0}" y1="20" x2="${x0}" y2="36" stroke="#d00" stroke-width="0.35"/>
<text x="${x0}" y="45" font-size="3" font-family="Arial, sans-serif" fill="#d00">${esc(L.start)}</text>
<text x="${x0}" y="58" font-size="3.4" font-family="Arial, sans-serif" font-weight="bold">${esc(L.check)}</text>
<line x1="${x0}" y1="64" x2="${x0 + 50}" y2="64" stroke="#000" stroke-width="0.6"/>
<line x1="${x0}" y1="61" x2="${x0}" y2="67" stroke="#000" stroke-width="0.4"/>
<line x1="${x0 + 50}" y1="61" x2="${x0 + 50}" y2="67" stroke="#000" stroke-width="0.4"/>
<text x="${x0 + 54}" y="65.2" font-size="2.8" font-family="Arial, sans-serif">${esc(L.must)}</text>
<text x="${x0}" y="73" font-size="2.6" font-family="Arial, sans-serif">${esc(L.reprint)}</text>
<text x="${x0}" y="100" font-size="3.4" font-family="Arial, sans-serif" font-weight="bold">${esc(L.card)}</text>
<text x="${x0}" y="104.5" font-size="2.6" font-family="Arial, sans-serif">${esc(L.cardText)}</text>
<line x1="${x0}" y1="110" x2="${x0 + 85.6}" y2="110" stroke="#000" stroke-width="0.5"/>
<line x1="${x0}" y1="107" x2="${x0}" y2="113" stroke="#000" stroke-width="0.4"/>
<line x1="${x0 + 85.6}" y1="107" x2="${x0 + 85.6}" y2="113" stroke="#000" stroke-width="0.4"/>
<text x="${x0 + 90}" y="111" font-size="2.6" font-family="Arial, sans-serif">${esc(L.cardLine)}</text>
<text x="${W - 5}" y="${H - 4}" font-size="2.4" text-anchor="end" font-family="Arial, sans-serif" fill="#555">${esc(L.url)}</text>
</svg>`;
}
