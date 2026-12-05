/** Open Graph image renderer (satori → resvg), used at build time only. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const fontDir = join(process.cwd(), 'node_modules', '@fontsource', 'geist-sans', 'files');
const fonts = [
  {
    name: 'Geist',
    data: readFileSync(join(fontDir, 'geist-sans-latin-400-normal.woff')),
    weight: 400 as const,
    style: 'normal' as const,
  },
  {
    name: 'Geist',
    data: readFileSync(join(fontDir, 'geist-sans-latin-600-normal.woff')),
    weight: 600 as const,
    style: 'normal' as const,
  },
];

const logoUri = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), 'public', 'logo.svg')).toString('base64')}`;

type El = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): El => ({
  type,
  props: { style, children },
});

/** Cut at a word boundary so the subtitle never ends mid-word. */
function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.;:–-]+$/, '')}…`;
}

export async function renderOg(title: string, subtitle: string): Promise<Uint8Array<ArrayBuffer>> {
  const tree = h(
    'div',
    {
      width: 1200,
      height: 630,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      background: '#fafafa',
      backgroundImage:
        'radial-gradient(circle at 12% 20%, rgba(0,223,216,0.28), transparent 40%), radial-gradient(circle at 40% 0%, rgba(0,124,240,0.24), transparent 42%), radial-gradient(circle at 78% 12%, rgba(255,0,128,0.16), transparent 40%), radial-gradient(circle at 92% 60%, rgba(249,203,40,0.2), transparent 38%)',
      fontFamily: 'Geist',
      color: '#171717',
    },
    [
      h(
        'div',
        { display: 'flex', alignItems: 'center', fontSize: 30, fontWeight: 600, letterSpacing: '-0.02em' },
        [
          { type: 'img', props: { src: logoUri, width: 48, height: 48, style: { marginRight: 16 } } },
          'FitMyFrames',
        ],
      ),
      h('div', { display: 'flex', flexDirection: 'column', width: 1056 }, [
        h(
          'div',
          {
            display: 'flex',
            fontSize: title.length > 40 ? 62 : 74,
            fontWeight: 600,
            letterSpacing: '-0.045em',
            lineHeight: 1.05,
          },
          title,
        ),
        h(
          'div',
          { display: 'flex', marginTop: 24, fontSize: 28, color: '#4d4d4d', lineHeight: 1.35, width: 1000 },
          shorten(subtitle, 150),
        ),
      ]),
      h('div', { display: 'flex', fontSize: 22, color: '#4d4d4d' }, 'Free · Private · Runs on your device'),
    ],
  );
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Uint8Array(new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());
}

/**
 * Pinterest image (1000×1500): brand, title, an original illustration (SVG string using
 * currentColor), a subtitle and the site address. Build time only.
 */
export async function renderPin(
  title: string,
  subtitle: string,
  artSvg: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const svg = artSvg.replace(/currentColor/g, '#171717');
  const art = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  const tree = h(
    'div',
    {
      width: 1000,
      height: 1500,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '72px 72px 64px',
      background: '#fafafa',
      backgroundImage:
        'radial-gradient(circle at 10% 8%, rgba(0,223,216,0.26), transparent 36%), radial-gradient(circle at 90% 6%, rgba(0,124,240,0.2), transparent 38%), radial-gradient(circle at 85% 92%, rgba(255,0,128,0.12), transparent 40%)',
      fontFamily: 'Geist',
      color: '#171717',
    },
    [
      h(
        'div',
        { display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em' },
        [
          { type: 'img', props: { src: logoUri, width: 52, height: 52, style: { marginRight: 16 } } },
          'FitMyFrames',
        ],
      ),
      h(
        'div',
        {
          display: 'flex',
          textAlign: 'center',
          justifyContent: 'center',
          fontSize: title.length > 34 ? 70 : 84,
          fontWeight: 600,
          letterSpacing: '-0.045em',
          lineHeight: 1.05,
          width: 856,
        },
        title,
      ),
      h(
        'div',
        {
          display: 'flex',
          width: 760,
          height: 760,
          alignItems: 'center',
          justifyContent: 'center',
          background: '#ffffff',
          borderRadius: 48,
          border: '2px solid #ebebeb',
        },
        [{ type: 'img', props: { src: art, width: 600, height: 700 } }],
      ),
      h(
        'div',
        {
          display: 'flex',
          textAlign: 'center',
          fontSize: 32,
          color: '#4d4d4d',
          lineHeight: 1.35,
          width: 840,
        },
        shorten(subtitle, 120),
      ),
      h('div', { display: 'flex', fontSize: 28, fontWeight: 600, color: '#171717' }, 'fitmyframes.com'),
    ],
  );
  const out = await satori(tree as never, { width: 1000, height: 1500, fonts });
  return new Uint8Array(new Resvg(out, { fitTo: { mode: 'width', value: 1000 } }).render().asPng());
}
