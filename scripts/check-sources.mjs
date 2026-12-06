// Checks that every "sources" URL in the content returns HTTP 200 (following redirects).
// node scripts/check-sources.mjs  – prints failures; exit code 1 if any URL fails.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const urls = new Map();
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(md|mdx)$/.test(f)) {
      const fm = readFileSync(p, 'utf8').split('---')[1] ?? '';
      for (const m of fm.matchAll(/url:\s*"?(https?:\/\/[^"\s]+)"?/g)) urls.set(m[1], p);
    }
  }
})('src/content');
const UA = 'Mozilla/5.0 (compatible; FitMyFrames-link-check/1.0)';
let bad = 0;
const results = await Promise.all(
  [...urls.keys()].map(async (u) => {
    for (const method of ['HEAD', 'GET']) {
      try {
        const r = await fetch(u, {
          method,
          redirect: 'follow',
          headers: { 'User-Agent': UA },
          signal: AbortSignal.timeout(20000),
        });
        if (r.ok) return [u, 200];
        if (method === 'GET') return [u, r.status];
      } catch (e) {
        if (method === 'GET') return [u, e.name];
      }
    }
  }),
);
// iso.org answers automated clients with 403 (bot protection); check those in a browser.
const MANUAL = /^https:\/\/www\.iso\.org\//;
for (const [u, s] of results) {
  if (s === 403 && MANUAL.test(u)) console.log(`manual	${u}	(bot-protected; open in a browser)`);
  else if (s !== 200) {
    bad++;
    console.log(`${s}\t${u}\t(${urls.get(u)})`);
  }
}
console.log(`${results.length} source URLs checked, ${bad} not 200`);
process.exitCode = bad ? 1 : 0;
