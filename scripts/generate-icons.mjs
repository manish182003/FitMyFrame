// Regenerates PNG icons from public/favicon.svg. Run after replacing the logo: node scripts/generate-icons.mjs
import sharp from 'sharp';
const src = 'public/favicon.svg';
const out = [
  ['public/favicon-32.png', 32],
  ['public/apple-touch-icon.png', 180],
  ['public/icon-192.png', 192],
  ['public/icon-512.png', 512],
];
for (const [file, size] of out) {
  const pad = Math.round(size * 0.12);
  await sharp(src, { density: 600 })
    .resize(size - pad * 2, size - pad * 2)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#ffffff' })
    .flatten({ background: '#ffffff' })
    .png()
    .toFile(file);
  console.log('wrote', file);
}
