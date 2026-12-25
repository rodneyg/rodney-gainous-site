import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const page = await readFile(new URL('public/safe/index.html', root), 'utf8');

test('the /safe landing page exists as a static page beside privacy and support', async () => {
  for (const sibling of ['public/safe/privacy/index.html', 'public/safe/support/index.html']) {
    await readFile(new URL(sibling, root), 'utf8');
  }
  assert.match(page, /<link rel="canonical" href="https:\/\/rodneygainous\.com\/safe\/">/);
  assert.match(page, /<title>SAFE Easy Privacy/);
});

test('the /safe landing page links to Safe support and privacy', () => {
  assert.match(page, /href="\/safe\/support"/);
  assert.match(page, /href="\/safe\/privacy"/);
});

test('the /safe call to action uses Safe blue #00C6FF', () => {
  assert.match(page, /\.cta \{[^}]*background: #00C6FF;/);
  assert.match(page, /class="cta cta-status" id="safe-app-store"/);
});

test('the /safe landing page has no App Store link while the app is off sale', () => {
  assert.doesNotMatch(page, /href="https:\/\/apps\.apple\.com/);
  assert.doesNotMatch(page, /href="https:\/\/itunes\.apple\.com/);
});

test('the /safe landing page states free core tools and one-time $2.99 Safe Pro', () => {
  assert.match(page, /core tools are free/);
  assert.match(page, /one-time \$2\.99 In-App Purchase/);
});

test('the /safe landing page has no em dash and is listed in the sitemap', async () => {
  assert.ok(!page.includes('\u2014'), 'em dash found');
  const xml = await readFile(new URL('public/sitemap.xml', root), 'utf8');
  assert.ok(xml.includes('<loc>https://rodneygainous.com/safe/</loc>'));
});
