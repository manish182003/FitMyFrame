// Regenerates PNG icons from the logo. Run after changing public/logo.svg:
//   node scripts/generate-icons.mjs
// public/favicon.svg and public/logo.svg are the logofa.st mark (rounded black square).
// scripts/logo-square.svg is the same mark without rounded corners, for platforms that apply
// their own mask (iOS home screen, Android maskable icons).
import sharp from 'sharp';

const rounded = 'public/logo.svg';
const square = 'scripts/logo-square.svg';
const out = [
  [rounded, 'public/favicon-32.png', 32],
  [rounded, 'public/icon-192.png', 192],
  [rounded, 'public/icon-512.png', 512],
  [square, 'public/apple-touch-icon.png', 180],
  [square, 'public/icon-maskable-512.png', 512],
];
for (const [src, file, size] of out) {
  await sharp(src, { density: 300 }).resize(size, size).png().toFile(file);
  console.log('wrote', file);
}
