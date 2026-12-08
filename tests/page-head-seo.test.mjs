import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Five sitemap pages shipped without a meta description or a canonical link.
// Search engines then wrote their own snippet, and Vercel serves each page with
// and without a trailing slash, so both copies could be indexed. Every page the
// sitemap lists must have a description and a canonical link to its sitemap URL.
const origin = 'https://rodneygainous.com';
const root = new URL('../', import.meta.url);

const sitemap = await readFile(new URL('public/sitemap.xml', root), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

for (const loc of locs) {
  const path = loc.slice(origin.length);
  const file = path === '/' ? 'index.html' : `public${path}index.html`;

  test(`${path} has a description and a canonical link`, async () => {
    const html = await readFile(new URL(file, root), 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    const description = head.match(/<meta\s+name="description"\s+content="([^"]*)"/);
    assert.ok(description, `${file} has a meta description`);
    assert.ok(description[1].trim().length >= 50, `${file} description is at least 50 characters`);
    const canonical = head.match(/<link\s+rel="canonical"\s+href="([^"]*)"/);
    assert.ok(canonical, `${file} has a canonical link`);
    assert.equal(canonical[1], loc, `${file} canonical matches its sitemap URL`);
  });
}
