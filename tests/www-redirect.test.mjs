import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

const wwwRedirect = () =>
  (config.redirects ?? []).find((rule) =>
    (rule.has ?? []).some((cond) => cond.type === 'host' && cond.value === 'www.rodneygainous.com'),
  );

test('www host redirects permanently to the apex domain', () => {
  const rule = wwwRedirect();
  assert.ok(rule, 'vercel.json needs a redirect for host www.rodneygainous.com');
  assert.equal(rule.permanent, true);
  assert.equal(rule.source, '/:path*');
  assert.equal(rule.destination, 'https://rodneygainous.com/:path*');
});

test('the redirect keeps every sitemap path on the apex domain', () => {
  const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length > 0);
  for (const loc of locs) {
    const { host } = new URL(loc);
    assert.equal(host, 'rodneygainous.com', `${loc} should use the apex host`);
  }
});

test('no apex rule redirects back to www', () => {
  for (const rule of config.redirects ?? []) {
    assert.ok(!String(rule.destination).includes('://www.'), 'a redirect to www would loop');
  }
});
