import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = readFileSync(new URL('../src/pages/Index.tsx', import.meta.url), 'utf8');

test('the slide deck reads its first slide position in the ResizeObserver callback, after layout', () => {
  assert.match(src, /new ResizeObserver\(\(\) => \{\s*updateSlide\(\);\s*settle\(\);\s*\}\)/);
});

test('the deck effect no longer reads scroll position synchronously during mount', () => {
  assert.doesNotMatch(src, /^\s*updateSlide\(\);\s*\n\s*deck\.addEventListener\('scroll'/m);
  assert.match(src, /deck\.addEventListener\('scroll', updateSlide, \{ passive: true \}\)/);
});
