// Notifies IndexNow (Bing, Yandex, Seznam, Naver…) about every URL in the built sitemaps.
// Run after a deploy: npm run indexnow   (add -- --dry to only print the request)
// The key file public/051eb517e2a92e1a2ed04e070107e2a5.txt must be live at https://fitmyframes.com/051eb517e2a92e1a2ed04e070107e2a5.txt first.
import { readFileSync, readdirSync } from 'node:fs';
const KEY = '051eb517e2a92e1a2ed04e070107e2a5';
const HOST = 'fitmyframes.com';
const urls = readdirSync('dist')
  .filter((f) => /^sitemap-.*\.xml$/.test(f) && f !== 'sitemap-index.xml')
  .flatMap((f) => [...readFileSync('dist/' + f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const body = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls };
if (process.argv.includes('--dry')) {
  console.log(JSON.stringify({ ...body, urlList: `${urls.length} URLs` }, null, 2));
} else {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  console.log(`IndexNow: HTTP ${r.status} for ${urls.length} URLs (200/202 = accepted)`);
}
