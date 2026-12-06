import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { attachDhashes } from './photo-hash.mjs';
import { formatCount, parseCount } from './photo-stats.mjs';

const PROFILE_HREF = 'https://www.pexels.com/@rodney-gainous-jr-1409588/';
const STATS_HREF = 'https://www.pexels.com/@rodney-gainous-jr-1409588/stats/';
const outputPath = path.resolve('src/data/pexels-photos.json');

const fetchText = async (url) => {
  const response = await fetch(url, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
  });

  if (!response.ok) {
    throw new Error(`${url} returned HTTP ${response.status}`);
  }

  return response.text();
};

const decodeHtml = (value) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const titleFromSlug = (slug) => {
  if (!slug) return 'Pexels photo';
  const cleaned = slug.replace(/-/g, ' ').trim();
  if (!cleaned || /^\d+$/.test(cleaned)) return 'Pexels photo';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

const photoImage = (id, width) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

const addPhoto = (photos, { id, slug, href, title, views, downloads }) => {
  if (!id) return;
  const current = photos.get(id) ?? {
    id,
    slug: slug ?? undefined,
    href: href ?? (slug ? `https://www.pexels.com/photo/${slug}-${id}/` : `https://www.pexels.com/photo/${id}/`),
    title: title ?? titleFromSlug(slug),
  };
  if (slug && !current.slug) {
    current.slug = slug;
    current.href = `https://www.pexels.com/photo/${slug}-${id}/`;
    if (current.title === 'Pexels photo') current.title = titleFromSlug(slug);
  }
  if (title && current.title === 'Pexels photo') current.title = title;
  if (typeof views === 'number') current.views = views;
  if (typeof downloads === 'number') current.downloads = downloads;
  photos.set(id, current);
};

export const parsePexelsStatsPage = (html) => {
  const photos = new Map();

  const linkPattern =
    /(?:https?:\/\/(?:www\.)?pexels\.com)?\/photo\/(?:((?:(?!https?:)[^"'/\s]+?))-)?(\d+)\/?/gi;
  for (const match of html.matchAll(linkPattern)) {
    addPhoto(photos, { slug: match[1], id: match[2] });
  }

  const blockPattern =
    /\/photo\/(?:((?:(?!https?:)[^"'/\s]+?))-)?(\d+)\/?[^<]{0,400}?([\d.,]+(?:\s*[KMB])?)\s*<\/h4>\s*(?:<p>)?\s*Views\s*(?:<\/p>)?\s*<h4>\s*([\d.,]+(?:\s*[KMB])?)\s*<\/h4>\s*(?:<p>)?\s*Downloads/gi;
  for (const match of html.matchAll(blockPattern)) {
    addPhoto(photos, {
      slug: match[1],
      id: match[2],
      views: parseCount(match[3]),
      downloads: parseCount(match[4]),
    });
  }

  // Fallback when tags are stripped, as in markdown scrapes and the unit fixture.
  const loosePattern =
    /\/photo\/(?:((?:(?!https?:)[^"'/\s]+?))-)?(\d+)\/[\s\S]{0,500}?([\d.,]+(?:\s*[KMB])?)\s*(?:\n|<[^>]+>)*Views[\s\S]{0,200}?([\d.,]+(?:\s*[KMB])?)\s*(?:\n|<[^>]+>)*Downloads/gi;
  for (const match of html.matchAll(loosePattern)) {
    addPhoto(photos, {
      slug: match[1],
      id: match[2],
      views: parseCount(match[3]),
      downloads: parseCount(match[4]),
    });
  }

  const viewsMatch = html.match(/Total Views\s*(?:<\/[^>]+>\s*)*([\d,]+)/i);
  const downloadsMatch = html.match(/([\d.,]+\s*[KMB]?)\s*downloads/i);

  const altPattern = /alt="([^"]+)"[^>]*src="https:\/\/images\.pexels\.com\/photos\/(\d+)\//gi;
  const srcAltPattern = /src="https:\/\/images\.pexels\.com\/photos\/(\d+)\/[^"]*"[^>]*alt="([^"]+)"/gi;
  for (const match of html.matchAll(altPattern)) {
    const raw = decodeHtml(match[1]).trim();
    if (raw && !/^free stock photo/i.test(raw) && raw.toLowerCase() !== 'stock photo') {
      const title = raw.replace(/\s*Stock Photo$/i, '').trim();
      addPhoto(photos, { id: match[2], title });
    }
  }
  for (const match of html.matchAll(srcAltPattern)) {
    const raw = decodeHtml(match[2]).trim();
    if (raw && !/^free stock photo/i.test(raw) && raw.toLowerCase() !== 'stock photo') {
      const title = raw.replace(/\s*Stock Photo$/i, '').trim();
      addPhoto(photos, { id: match[1], title });
    }
  }

  return {
    views: viewsMatch ? parseCount(viewsMatch[1]) : undefined,
    downloads: downloadsMatch ? parseCount(downloadsMatch[1]) : undefined,
    photos: [...photos.values()],
  };
};

const toCard = (photo) => {
  if (typeof photo.views !== 'number' || typeof photo.downloads !== 'number') {
    throw new Error(`Pexels photo ${photo.id} is missing views or downloads`);
  }

  return {
    id: photo.id,
    title: photo.title || titleFromSlug(photo.slug),
    href: photo.href,
    image: photoImage(photo.id, 1080),
    small: photoImage(photo.id, 400),
    source: 'Pexels',
    views: photo.views,
    downloads: photo.downloads,
    viewLabel: `${formatCount(photo.views)} views`,
    downloadLabel: `${formatCount(photo.downloads)} downloads`,
  };
};

const readFallback = async () => {
  try {
    return JSON.parse(await readFile(outputPath, 'utf8'));
  } catch {
    return undefined;
  }
};

export const buildPexelsSnapshot = (parsed) => {
  if (typeof parsed.views !== 'number') {
    throw new Error('Pexels stats page did not include an exact Total Views figure');
  }
  if (typeof parsed.downloads !== 'number') {
    throw new Error('Pexels stats page did not include a profile download total');
  }

  const photos = parsed.photos
    .filter((photo) => typeof photo.views === 'number' && typeof photo.downloads === 'number')
    .map(toCard)
    .sort((a, b) => b.views - a.views || b.downloads - a.downloads);

  if (photos.length === 0) {
    throw new Error('Pexels stats page did not include any photos with views and downloads');
  }

  return {
    profile: {
      href: PROFILE_HREF,
      statsHref: STATS_HREF,
      photoCount: photos.length,
      views: parsed.views,
      downloads: parsed.downloads,
      viewLabel: `${formatCount(parsed.views)} views`,
      downloadLabel: `${formatCount(parsed.downloads)} downloads`,
    },
    photos,
  };
};

const shouldRun = import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('update-pexels-photos.mjs');

if (shouldRun) {
  try {
    const html = await fetchText(STATS_HREF);
    const payload = buildPexelsSnapshot(parsePexelsStatsPage(html));
    const previous = await readFallback();
    payload.photos = await attachDhashes(payload.photos, previous?.photos);
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Updated ${outputPath} with ${payload.photos.length} Pexels photos.`);
  } catch (error) {
    const fallback = await readFallback();
    if (fallback) {
      console.warn(`Keeping existing ${outputPath}: ${error.message}`);
    } else {
      console.warn(`Could not update Pexels photos: ${error.message}`);
    }
  }
}
