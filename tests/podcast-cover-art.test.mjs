import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';

// The Beat The Odds cover art once loaded from i.scdn.co, a third-party
// origin. Lighthouse listed it as a preconnect candidate (about 300 ms of LCP)
// because the browser had to open a new connection just for that image. The
// site now serves the same file from public/podcast/.
const root = new URL('../', import.meta.url);
const episodes = JSON.parse(await readFile(new URL('src/data/beat-the-odds-episodes.json', root), 'utf8'));

test('podcast cover art is served from the site, not i.scdn.co', async () => {
  assert.doesNotMatch(episodes.coverArt.src, /^https?:|scdn\.co/);
  assert.equal(episodes.coverArt.src, 'podcast/beat-the-odds-cover.jpg');
  const file = await stat(new URL(`public/${episodes.coverArt.src}`, root));
  assert.ok(file.size > 0 && file.size < 20_000, `unexpected size ${file.size}`);
});

test('components prefix the cover art with the base URL', async () => {
  for (const name of ['ProofSequence.tsx', 'PodcastSection.tsx']) {
    const source = await readFile(new URL(`src/components/${name}`, root), 'utf8');
    assert.doesNotMatch(source, /i\.scdn\.co/);
    assert.match(source, /(\$\{base\}|BASE_URL\}?)\$\{episodes\.coverArt\.src\}/, name);
  }
});
