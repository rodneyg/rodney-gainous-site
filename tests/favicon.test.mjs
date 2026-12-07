import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Without an icon link, browsers request /favicon.ico, which the site does not
// serve, and log a 404 console error on every page view.
const pages = [
  'index.html',
  'public/sms/index.html',
  'public/sms/privacy/index.html',
  'public/sms/terms/index.html',
  'public/safe/privacy/index.html',
  'public/ai-code-review-signal/index.html',
];

for (const page of pages) {
  test(`${page} declares an icon so browsers skip /favicon.ico`, async () => {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.match(head, /<link rel="icon" href="[^"]+"/);
  });
}
