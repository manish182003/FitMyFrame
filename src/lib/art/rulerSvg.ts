/**
 * True-size printable PD ruler (units are millimeters via the viewBox + width/height in mm).
 * Print at 100% / "Actual size" and check the 50 mm line with any ruler or a bank card.
 */
export function pdRulerSvg(opts: { forScreen?: boolean } = {}): string {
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${size} role="img" aria-label="Printable pupillary distance ruler with a 50 millimeter print-scale check line and a bank card outline">
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="#fff" stroke="#999" stroke-width="0.2" stroke-dasharray="2 1"/>
<text x="${x0}" y="10" font-size="4.2" font-family="Arial, sans-serif" font-weight="bold">FitMyFrames PD ruler (mm)</text>
<text x="${x0}" y="15" font-size="2.6" font-family="Arial, sans-serif">Cut along the dashed line. Hold the zero under the center of one pupil, read the center of the other.</text>
<rect x="${x0 - 2}" y="18" width="${len + 4}" height="18" fill="none" stroke="#000" stroke-width="0.25"/>
${ticks.join('')}
<line x1="${x0}" y1="20" x2="${x0}" y2="36" stroke="#d00" stroke-width="0.35"/>
<text x="${x0}" y="45" font-size="3" font-family="Arial, sans-serif" fill="#d00">0 – start here</text>
<text x="${x0}" y="58" font-size="3.4" font-family="Arial, sans-serif" font-weight="bold">Print-scale check</text>
<line x1="${x0}" y1="64" x2="${x0 + 50}" y2="64" stroke="#000" stroke-width="0.6"/>
<line x1="${x0}" y1="61" x2="${x0}" y2="67" stroke="#000" stroke-width="0.4"/>
<line x1="${x0 + 50}" y1="61" x2="${x0 + 50}" y2="67" stroke="#000" stroke-width="0.4"/>
<text x="${x0 + 54}" y="65.2" font-size="2.8" font-family="Arial, sans-serif">This line must measure exactly 50 mm (5.0 cm).</text>
<text x="${x0}" y="73" font-size="2.6" font-family="Arial, sans-serif">If it doesn’t, print again with scale set to 100% / “Actual size” (not “Fit to page”).</text>
<text x="${x0}" y="100" font-size="3.4" font-family="Arial, sans-serif" font-weight="bold">Card check</text>
<text x="${x0}" y="104.5" font-size="2.6" font-family="Arial, sans-serif">A bank card is 85.6 mm wide (ISO/IEC 7810 ID-1). Its long edge should match this line:</text>
<line x1="${x0}" y1="110" x2="${x0 + 85.6}" y2="110" stroke="#000" stroke-width="0.5"/>
<line x1="${x0}" y1="107" x2="${x0}" y2="113" stroke="#000" stroke-width="0.4"/>
<line x1="${x0 + 85.6}" y1="107" x2="${x0 + 85.6}" y2="113" stroke="#000" stroke-width="0.4"/>
<text x="${x0 + 90}" y="111" font-size="2.6" font-family="Arial, sans-serif">← 85.6 mm: lay a card on this line</text>
<text x="${W - 5}" y="${H - 4}" font-size="2.4" text-anchor="end" font-family="Arial, sans-serif" fill="#555">fitmyframes.com/pd-ruler</text>
</svg>`;
}
