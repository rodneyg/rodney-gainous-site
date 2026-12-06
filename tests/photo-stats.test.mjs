import assert from 'node:assert/strict';
import { test } from 'node:test';

import unsplashData from '../src/data/unsplash-photos.json' with { type: 'json' };
import pexelsData from '../src/data/pexels-photos.json' with { type: 'json' };
import { combineTotals, formatCount, labeledTotals, parseCount } from '../scripts/photo-stats.mjs';
import { parsePexelsStatsPage } from '../scripts/update-pexels-photos.mjs';

test('parses exact counts and compact Pexels labels', () => {
  assert.equal(parseCount('970,977'), 970977);
  assert.equal(parseCount('5.7K'), 5700);
  assert.equal(parseCount('729.1K'), 729100);
  assert.equal(parseCount('16'), 16);
  assert.equal(parseCount('not a number'), undefined);
});

test('formats counts the same way the photo section does', () => {
  assert.equal(formatCount(970977), '971K');
  assert.equal(formatCount(5700), '5.7K');
  assert.equal(formatCount(8197040), '8.2M');
  assert.equal(formatCount(30914), '30.9K');
});

test('combines Unsplash and Pexels profile totals without inventing a missing number', () => {
  const combined = labeledTotals(combineTotals(unsplashData.profile, pexelsData.profile));
  assert.equal(combined.views, unsplashData.profile.views + pexelsData.profile.views);
  assert.equal(combined.downloads, unsplashData.profile.downloads + pexelsData.profile.downloads);
  assert.equal(combined.viewLabel, `${formatCount(combined.views)} views`);
  assert.equal(combined.downloadLabel, `${formatCount(combined.downloads)} downloads`);
  assert.equal(combineTotals({ views: 10 }, { downloads: 3 }).views, undefined);
});

test('parses the Pexels stats page for the exact view total and each photo', () => {
  const html = `
    <a href="/photo/man-wearing-turtleneck-shirt-2719416/">portrait</a>
    <h4>729.1K</h4><p>Views</p><h4>4.2K</h4><p>Downloads</p>
    <a href="https://www.pexels.com/photo/2754837/">photo</a>
    <h4>6.3K</h4><p>Views</p><h4>62</h4><p>Downloads</p>
    Total Views
    970,977
    Remaining Views
    29K
    971K views •5.7K downloads
  `;
  const parsed = parsePexelsStatsPage(html);
  assert.equal(parsed.views, 970977);
  assert.equal(parsed.downloads, 5700);
  assert.equal(parsed.photos.length, 2);
  const byId = Object.fromEntries(parsed.photos.map((photo) => [photo.id, photo]));
  assert.equal(byId['2719416'].views, 729100);
  assert.equal(byId['2719416'].downloads, 4200);
  assert.equal(byId['2719416'].href, 'https://www.pexels.com/photo/man-wearing-turtleneck-shirt-2719416/');
  assert.equal(byId['2754837'].views, 6300);
  assert.equal(byId['2754837'].downloads, 62);
});

test('the Pexels snapshot has eight photos and a refreshable profile total', () => {
  assert.equal(pexelsData.profile.href, 'https://www.pexels.com/@rodney-gainous-jr-1409588/');
  assert.equal(pexelsData.profile.photoCount, 8);
  assert.equal(pexelsData.profile.views, 970977);
  assert.equal(pexelsData.photos.length, 8);
  for (const photo of pexelsData.photos) {
    assert.match(photo.href, /^https:\/\/www\.pexels\.com\/photo\//);
    assert.match(photo.image, /^https:\/\/images\.pexels\.com\/photos\//);
    assert.equal(typeof photo.views, 'number');
    assert.equal(typeof photo.downloads, 'number');
  }
});
