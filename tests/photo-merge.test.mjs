import assert from 'node:assert/strict';
import { test } from 'node:test';
import jpeg from 'jpeg-js';

import unsplashData from '../src/data/unsplash-photos.json' with { type: 'json' };
import pexelsData from '../src/data/pexels-photos.json' with { type: 'json' };
import photoMatches from '../src/data/photo-matches.json' with { type: 'json' };
import { DHASH_THRESHOLD, dHashFromJpeg, hammingDistance } from '../scripts/photo-hash.mjs';
import { mergePhotoSets } from '../scripts/photo-merge.mjs';
import { combineTotals, formatCount } from '../scripts/photo-stats.mjs';

const encodePattern = (kind) => {
  const width = 16;
  const height = 16;
  const data = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const value = kind === 'forward' ? x * 16 : kind === 'reverse' ? (15 - x) * 16 : ((x + y) % 2) * 255;
      data[index] = value;
      data[index + 1] = kind === 'checker' ? value : y * 16;
      data[index + 2] = 80;
      data[index + 3] = 255;
    }
  }
  return jpeg.encode({ width, height, data }, 90).data;
};

test('dHash matches identical thumbnails and stays within the merge threshold for a close crop', () => {
  const original = encodePattern('forward');
  const same = dHashFromJpeg(original);
  assert.equal(dHashFromJpeg(Buffer.from(original)), same);
  assert.equal(hammingDistance(same, same), 0);
  assert.equal(hammingDistance(undefined, same), Number.POSITIVE_INFINITY);
  assert.ok(hammingDistance(same, dHashFromJpeg(encodePattern('reverse'))) > DHASH_THRESHOLD);
});

test('merges photos with a close dHash and sums views and downloads from both sources', () => {
  const unsplash = [
    { id: 'u1', title: 'Portrait', href: 'https://unsplash.com/photos/u1', image: 'https://example.com/u1.jpg', views: 100, downloads: 8, dhash: 'ffffffffffffffff' },
  ];
  const pexels = [
    { id: 'p1', title: 'Portrait copy', href: 'https://www.pexels.com/photo/p1/', image: 'https://example.com/p1.jpg', views: 50, downloads: 3, dhash: 'fffffffffffffffe' },
    { id: 'p2', title: 'Other', href: 'https://www.pexels.com/photo/p2/', image: 'https://example.com/p2.jpg', views: 9, downloads: 1, dhash: '0000000000000000' },
  ];

  const gallery = mergePhotoSets(unsplash, pexels);
  assert.equal(gallery.length, 2);
  assert.equal(gallery[0].id, 'merged-u1-p1');
  assert.equal(gallery[0].views, 150);
  assert.equal(gallery[0].downloads, 11);
  assert.equal(gallery[0].viewLabel, '150 views');
  assert.equal(gallery[0].downloadLabel, '11 downloads');
  assert.deepEqual(
    gallery[0].sources.map((source) => source.name),
    ['Unsplash', 'Pexels'],
  );
  assert.equal(gallery[0].sources[0].href, 'https://unsplash.com/photos/u1');
  assert.equal(gallery[0].sources[1].href, 'https://www.pexels.com/photo/p1/');
  assert.equal(gallery[1].id, 'pexels-p2');
  assert.equal(gallery[1].views, 9);
});

test('manual overrides force or block a merge even when the hashes disagree', () => {
  const unsplash = [
    { id: 'u1', title: 'A', href: 'https://unsplash.com/photos/u1', image: 'https://example.com/u1.jpg', views: 20, downloads: 2, dhash: 'aaaaaaaaaaaaaaaa' },
  ];
  const pexels = [
    { id: 'p1', title: 'B', href: 'https://www.pexels.com/photo/p1/', image: 'https://example.com/p1.jpg', views: 5, downloads: 1, dhash: '5555555555555555' },
  ];

  const forced = mergePhotoSets(unsplash, pexels, { matches: [{ unsplashId: 'u1', pexelsId: 'p1' }] });
  assert.equal(forced.length, 1);
  assert.equal(forced[0].views, 25);

  const blocked = mergePhotoSets(unsplash, pexels, {
    matches: [{ unsplashId: 'u1', pexelsId: 'p1' }],
    nonMatches: [{ unsplashId: 'u1', pexelsId: 'p1' }],
  });
  assert.equal(blocked.length, 2);

  const closeButBlocked = mergePhotoSets(
    [{ ...unsplash[0], dhash: 'ffffffffffffffff' }],
    [{ ...pexels[0], dhash: 'fffffffffffffffe' }],
    { nonMatches: [{ unsplashId: 'u1', pexelsId: 'p1' }] },
  );
  assert.equal(closeButBlocked.length, 2);
});

test('does not invent a combined count when one source is missing a number', () => {
  const gallery = mergePhotoSets(
    [{ id: 'u1', title: 'A', href: 'https://unsplash.com/u1', image: 'https://example.com/u1.jpg', views: 20, dhash: 'ffffffffffffffff' }],
    [{ id: 'p1', title: 'B', href: 'https://www.pexels.com/photo/p1/', image: 'https://example.com/p1.jpg', views: 5, downloads: 1, dhash: 'ffffffffffffffff' }],
    { matches: [{ unsplashId: 'u1', pexelsId: 'p1' }] },
  );
  assert.equal(gallery[0].views, 25);
  assert.equal(gallery[0].downloads, undefined);
  assert.equal(gallery[0].downloadLabel, undefined);
});

test('the committed snapshots merge the two matching portraits and keep the Nike photos separate', () => {
  const gallery = mergePhotoSets(unsplashData.photos, pexelsData.photos, photoMatches);
  const merged = gallery.filter((photo) => photo.sources.length > 1);
  const ids = merged.map((photo) => photo.id).sort();

  assert.equal(gallery.length, 10);
  assert.deepEqual(ids, ['merged-p_VF71muhRs-2719416', 'merged-tnuQlzVZr2c-2719417']);

  const portrait = gallery.find((photo) => photo.id === 'merged-p_VF71muhRs-2719416');
  const profile = gallery.find((photo) => photo.id === 'merged-tnuQlzVZr2c-2719417');
  const unsplashById = Object.fromEntries(unsplashData.photos.map((photo) => [photo.id, photo]));
  const pexelsById = Object.fromEntries(pexelsData.photos.map((photo) => [String(photo.id), photo]));

  assert.equal(portrait.views, unsplashById.p_VF71muhRs.views + pexelsById['2719416'].views);
  assert.equal(portrait.downloads, unsplashById.p_VF71muhRs.downloads + pexelsById['2719416'].downloads);
  assert.equal(portrait.viewLabel, `${formatCount(portrait.views)} views`);
  assert.equal(profile.views, unsplashById.tnuQlzVZr2c.views + pexelsById['2719417'].views);
  assert.equal(profile.downloads, unsplashById.tnuQlzVZr2c.downloads + pexelsById['2719417'].downloads);

  const nikeUnsplash = gallery.find((photo) => photo.id === 'unsplash-FF9T7rQMxqY');
  const nikePexels = gallery.find((photo) => photo.id === 'pexels-3294344');
  assert.equal(nikeUnsplash.views, unsplashById.FF9T7rQMxqY.views);
  assert.equal(nikePexels.views, pexelsById['3294344'].views);

  const ranks = gallery.map((photo) => photo.views);
  assert.deepEqual(ranks, [...ranks].sort((left, right) => right - left));

  const headline = combineTotals(unsplashData.profile, pexelsData.profile);
  assert.equal(headline.views, unsplashData.profile.views + pexelsData.profile.views);
  assert.equal(headline.downloads, unsplashData.profile.downloads + pexelsData.profile.downloads);
  const galleryViewSum = gallery.reduce((sum, photo) => sum + photo.views, 0);
  assert.ok(headline.views > galleryViewSum);
});
