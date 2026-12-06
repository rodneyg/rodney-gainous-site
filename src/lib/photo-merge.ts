import { formatCount } from '@/lib/photo-stats';

export const DHASH_THRESHOLD = 10;

export type SourceName = 'Unsplash' | 'Pexels';

export type SnapshotPhoto = {
  id: string;
  title: string;
  href: string;
  image: string;
  views?: number;
  downloads?: number;
  dhash?: string;
};

export type PhotoMatchOverrides = {
  threshold?: number;
  matches?: Array<{ unsplashId: string; pexelsId: string }>;
  nonMatches?: Array<{ unsplashId: string; pexelsId: string }>;
};

export type PhotoSource = {
  name: SourceName;
  id: string;
  href: string;
  views?: number;
  downloads?: number;
};

export type GalleryPhoto = {
  id: string;
  title: string;
  image: string;
  views?: number;
  downloads?: number;
  viewLabel?: string;
  downloadLabel?: string;
  sources: PhotoSource[];
};

const pairKey = (unsplashId: string, pexelsId: string) => `${unsplashId}:${pexelsId}`;

const overrideSet = (pairs: Array<{ unsplashId: string; pexelsId: string }> = []) =>
  new Set(pairs.map((pair) => pairKey(pair.unsplashId, pair.pexelsId)));

export const hammingDistance = (left?: string, right?: string) => {
  if (typeof left !== 'string' || typeof right !== 'string') return Number.POSITIVE_INFINITY;
  if (!/^[0-9a-f]+$/i.test(left) || !/^[0-9a-f]+$/i.test(right)) return Number.POSITIVE_INFINITY;

  let xor = BigInt(`0x${left}`) ^ BigInt(`0x${right}`);
  let distance = 0;
  while (xor) {
    distance += Number(xor & 1n);
    xor >>= 1n;
  }
  return distance;
};

const sumField = (left: SnapshotPhoto, right: SnapshotPhoto, key: 'views' | 'downloads') => {
  const a = left[key];
  const b = right[key];
  if (typeof a === 'number' && Number.isFinite(a) && typeof b === 'number' && Number.isFinite(b)) {
    return a + b;
  }
  return undefined;
};

const labeled = (views?: number, downloads?: number) => ({
  views,
  downloads,
  viewLabel: views == null ? undefined : `${formatCount(views)} views`,
  downloadLabel: downloads == null ? undefined : `${formatCount(downloads)} downloads`,
});

export const asSinglePhoto = (photo: SnapshotPhoto, name: SourceName): GalleryPhoto => {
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

export const mergePair = (unsplash: SnapshotPhoto, pexels: SnapshotPhoto): GalleryPhoto => {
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
  unsplashPhotos: SnapshotPhoto[] = [],
  pexelsPhotos: SnapshotPhoto[] = [],
  overrides: PhotoMatchOverrides = {},
  threshold = overrides.threshold ?? DHASH_THRESHOLD,
): GalleryPhoto[] => {
  const manual = (overrides.matches ?? []).slice();
  const blocked = overrideSet(overrides.nonMatches);
  const usedUnsplash = new Set<string>();
  const usedPexels = new Set<string>();
  const pairs: Array<{ unsplash: SnapshotPhoto; pexels: SnapshotPhoto }> = [];

  for (const match of manual) {
    const unsplash = unsplashPhotos.find((photo) => String(photo.id) === String(match.unsplashId));
    const pexels = pexelsPhotos.find((photo) => String(photo.id) === String(match.pexelsId));
    if (!unsplash || !pexels) continue;
    if (blocked.has(pairKey(String(unsplash.id), String(pexels.id)))) continue;
    pairs.push({ unsplash, pexels });
    usedUnsplash.add(String(unsplash.id));
    usedPexels.add(String(pexels.id));
  }

  const candidates: Array<{ unsplash: SnapshotPhoto; pexels: SnapshotPhoto; distance: number }> = [];
  for (const unsplash of unsplashPhotos) {
    if (usedUnsplash.has(String(unsplash.id))) continue;
    for (const pexels of pexelsPhotos) {
      if (usedPexels.has(String(pexels.id))) continue;
      if (blocked.has(pairKey(String(unsplash.id), String(pexels.id)))) continue;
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
    pairs.push(candidate);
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
