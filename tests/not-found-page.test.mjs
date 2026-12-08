import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { notFoundPage } from '../scripts/not-found-page.mjs';

const runPlugin = (root) => {
  const plugin = notFoundPage();
  plugin.configResolved({ root, build: { outDir: 'dist' } });
  plugin.closeBundle();
};

test('the build copies the app shell to dist/404.html', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'not-found-'));
  try {
    mkdirSync(path.join(root, 'dist'));
    const shell = '<!DOCTYPE html><div id="root"></div><script type="module" src="/assets/index.js"></script>';
    writeFileSync(path.join(root, 'dist', 'index.html'), shell);
    runPlugin(root);
    assert.equal(readFileSync(path.join(root, 'dist', '404.html'), 'utf8'), shell);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the plugin skips quietly when there is no app shell', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'not-found-'));
  try {
    mkdirSync(path.join(root, 'dist'));
    runPlugin(root);
    assert.equal(existsSync(path.join(root, 'dist', '404.html')), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the plugin runs only for builds and is registered in vite.config.ts', () => {
  assert.equal(notFoundPage().apply, 'build');
  const config = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
  assert.match(config, /notFoundPage\(\)/);
});

test('the app has a catch-all NotFound route for the 404 page to render', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /<Route path="\*" element={<NotFound \/>} \/>/);
});
