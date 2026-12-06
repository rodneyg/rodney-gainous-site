import { formatCount } from './photo-stats.mjs';
import { DHASH_THRESHOLD, hammingDistance } from './photo-hash.mjs';

const pairKey = (unsplashId, pexelsId) => `${unsplashId}:${pexelsId}`;

const overrideSet = (pairs = []) =>
  new Set((pairs ?? []).map((pair) => pairKey(pair.unsplashId, pair.pexelsId)));

const sumField = (left, right, key) => {
  const a = left?.[key];
  const b = right?.[key];
  if (typeof a === 'number' && Number.isFinite(a) && typeof b === 'number' && Number.isFinite(b)) {
    return a + b;
  }
  return undefined;
};

const labeled = (views, downloads) => ({
  views,
  downloads,
  viewLabel: views == null ? undefined : `${formatCount(views)} views`,
  downloadLabel: downloads == null ? undefined : `${formatCount(downloads)} downloads`,
});

export const asSinglePhoto = (photo, name) => {
  const views = typeof photo.views === 'number' && Number.isFinite(photo.views) ? photo.views : undefined;
  const downloads =
    typeof photo.downloads === 'number' && Number.isFinite(photo.downloads) ? photo.downloads : undefined;

  return {
    id: `${name.toLowerCase()}-${photo.id}`,
    title: photo.title,
    image: photo.image,
    ...labeled(views, downloads),
    sources: [
      {
        name,
        id: String(photo.id),
        href: photo.href,
        views,
        downloads,
      },
    ],
  };
};

export const mergePair = (unsplash, pexels) => {
  const views = sumField(unsplash, pexels, 'views');
  const downloads = sumField(unsplash, pexels, 'downloads');

  return {
    id: `merged-${unsplash.id}-${pexels.id}`,
    title: unsplash.title || pexels.title,
    image: unsplash.image || pexels.image,
    ...labeled(views, downloads),
    sources: [
      {
        name: 'Unsplash',
        id: String(unsplash.id),
        href: unsplash.href,
        views: unsplash.views,
        downloads: unsplash.downloads,
      },
      {
        name: 'Pexels',
        id: String(pexels.id),
        href: pexels.href,
        views: pexels.views,
        downloads: pexels.downloads,
      },
    ],
  };
};

export const mergePhotoSets = (
  unsplashPhotos = [],
  pexelsPhotos = [],
  overrides = {},
  threshold = overrides.threshold ?? DHASH_THRESHOLD,
) => {
  const manual = (overrides.matches ?? []).slice();
  const blocked = overrideSet(overrides.nonMatches);
  const usedUnsplash = new Set();
  const usedPexels = new Set();
  const pairs = [];

  for (const match of manual) {
    const unsplash = unsplashPhotos.find((photo) => String(photo.id) === String(match.unsplashId));
    const pexels = pexelsPhotos.find((photo) => String(photo.id) === String(match.pexelsId));
    if (!unsplash || !pexels) continue;
    if (blocked.has(pairKey(unsplash.id, pexels.id))) continue;
    pairs.push({ unsplash, pexels, reason: 'manual' });
    usedUnsplash.add(String(unsplash.id));
    usedPexels.add(String(pexels.id));
  }

  const candidates = [];
  for (const unsplash of unsplashPhotos) {
    if (usedUnsplash.has(String(unsplash.id))) continue;
    for (const pexels of pexelsPhotos) {
      if (usedPexels.has(String(pexels.id))) continue;
      if (blocked.has(pairKey(unsplash.id, pexels.id))) continue;
      const distance = hammingDistance(unsplash.dhash, pexels.dhash);
      if (distance <= threshold) {
        candidates.push({ unsplash, pexels, distance });
      }
    }
  }

  candidates.sort((left, right) => left.distance - right.distance);
  for (const candidate of candidates) {
    const unsplashId = String(candidate.unsplash.id);
    const pexelsId = String(candidate.pexels.id);
    if (usedUnsplash.has(unsplashId) || usedPexels.has(pexelsId)) continue;
    pairs.push({ ...candidate, reason: 'hash' });
    usedUnsplash.add(unsplashId);
    usedPexels.add(pexelsId);
  }

  const gallery = pairs.map((pair) => mergePair(pair.unsplash, pair.pexels));
  for (const photo of unsplashPhotos) {
    if (!usedUnsplash.has(String(photo.id))) gallery.push(asSinglePhoto(photo, 'Unsplash'));
  }
  for (const photo of pexelsPhotos) {
    if (!usedPexels.has(String(photo.id))) gallery.push(asSinglePhoto(photo, 'Pexels'));
  }

  return gallery.sort(
    (left, right) =>
      (right.views ?? Number.NEGATIVE_INFINITY) - (left.views ?? Number.NEGATIVE_INFINITY) ||
      (right.downloads ?? Number.NEGATIVE_INFINITY) - (left.downloads ?? Number.NEGATIVE_INFINITY),
  );
};
