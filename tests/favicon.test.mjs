import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Without an icon link, browsers request /favicon.ico, which the site does not
// serve, and log a 404 console error on every page view.
const root = new URL('../', import.meta.url);

async function htmlPagesUnder(dir) {
  const found = [];
  for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
    const rel = `${dir}${entry.name}`;
    if (entry.isDirectory()) found.push(...(await htmlPagesUnder(`${rel}/`)));
    else if (entry.name.endsWith('.html')) found.push(rel);
  }
  return found;
}

// Every static page in public/ is checked, so a new page cannot skip the icon
// link the way public/safe/support/index.html once did.
const pages = ['index.html', ...(await htmlPagesUnder('public/'))];

test('the favicon check covers the known static pages', () => {
  for (const page of [
    'public/safe/privacy/index.html',
    'public/safe/support/index.html',
    'public/sms/index.html',
    'public/ai-code-review-signal/index.html',
  ]) {
    assert.ok(pages.includes(page), `${page} is not covered`);
  }
});

for (const page of pages) {
  test(`${page} declares an icon so browsers skip /favicon.ico`, async () => {
    const html = await readFile(new URL(page, root), 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.match(head, /<link rel="icon" href="[^"]+"/);
  });
}
