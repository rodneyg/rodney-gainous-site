import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';

// The AutoFighterPro highlight card once loaded its picture from i.ytimg.com,
// which YouTube serves with a 2 hour cache. Lighthouse flagged it under
// "Use efficient cache lifetimes". The card now uses a local WebP copy.
const root = new URL('../', import.meta.url);
const source = await readFile(new URL('src/components/ProofSequence.tsx', root), 'utf8');

test('highlight cards do not load images from i.ytimg.com', () => {
  assert.doesNotMatch(source, /i\.ytimg\.com/);
});

test('the AutoFighterPro highlight uses the local WebP', async () => {
  assert.match(source, /project-visuals\/autofighterpro-1\.webp/);
  const file = await stat(new URL('public/project-visuals/autofighterpro-1.webp', root));
  assert.ok(file.size > 0 && file.size < 20_000, `unexpected size ${file.size}`);
});
