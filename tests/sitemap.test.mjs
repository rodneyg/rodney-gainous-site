import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Crawlers request /sitemap.xml, which used to return a 404. The sitemap must
// exist, be linked from robots.txt, and list only pages the build ships.
const origin = 'https://rodneygainous.com';
const root = new URL('../', import.meta.url);

test('robots.txt points crawlers at the sitemap', async () => {
  const robots = await readFile(new URL('public/robots.txt', root), 'utf8');
  assert.match(robots, new RegExp(`^Sitemap: ${origin}/sitemap\\.xml$`, 'm'));
});

test('sitemap.xml lists only pages that exist', async () => {
  const xml = await readFile(new URL('public/sitemap.xml', root), 'utf8');
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.includes(`${origin}/`), 'homepage is listed');
  assert.equal(new Set(locs).size, locs.length, 'no duplicate URLs');
  for (const loc of locs) {
    assert.ok(loc.startsWith(`${origin}/`), `${loc} uses the canonical origin`);
    const path = loc.slice(origin.length);
    const file = path === '/' ? 'index.html' : `public${path}index.html`;
    assert.ok(existsSync(new URL(file, root)), `${loc} maps to ${file}`);
  }
});
