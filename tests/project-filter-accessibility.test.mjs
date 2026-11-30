import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer as createViteServer } from 'vite';

let vite;
let server;
let browser;
let url;

before(async () => {
  vite = await createViteServer({ server: { middlewareMode: true, hmr: false, watch: null } });
  server = createServer(vite.middlewares);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await vite?.close();
  server?.close();
});

test('project search has a programmatic accessible name', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.route('**/*', (route) => route.request().url().startsWith(url) ? route.continue() : route.abort());
    await page.goto(`${url}/#projects`, { waitUntil: 'networkidle' });
    const search = page.getByRole('textbox', { name: 'Search projects' });
    assert.equal(await search.count(), 1);
    assert.ok(await search.isVisible());
  } finally {
    await page.context().close();
  }
});
