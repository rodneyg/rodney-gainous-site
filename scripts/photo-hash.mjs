import jpeg from 'jpeg-js';

export const DHASH_THRESHOLD = 10;

export const thumbnailHeaders = {
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'image/jpeg,image/*;q=0.8,*/*;q=0.5',
};

const clamp = (value, max) => Math.min(max, Math.max(0, value));

export const dHashFromJpeg = (buffer) => {
  const raw = jpeg.decode(buffer, { useTArray: true, maxMemoryUsageInMB: 50 });
  const width = 9;
  const height = 8;
  const gray = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sx = clamp(Math.floor(((x + 0.5) * raw.width) / width), raw.width - 1);
      const sy = clamp(Math.floor(((y + 0.5) * raw.height) / height), raw.height - 1);
      const index = (sy * raw.width + sx) * 4;
      gray.push(raw.data[index] * 0.299 + raw.data[index + 1] * 0.587 + raw.data[index + 2] * 0.114);
    }
  }

  let bits = 0n;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width - 1; x += 1) {
      bits = (bits << 1n) | (gray[y * width + x] > gray[y * width + x + 1] ? 1n : 0n);
    }
  }

  return bits.toString(16).padStart(16, '0');
};

export const hammingDistance = (left, right) => {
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

export const thumbnailUrl = (photo) => photo?.small || photo?.image;

export const fetchJpeg = async (url) => {
  const response = await fetch(url, { headers: thumbnailHeaders });
  if (!response.ok) {
    throw new Error(`${url} returned HTTP ${response.status}`);
  }
  return Buffer.from(await response.arrayBuffer());
};

export const attachDhashes = async (photos, previousPhotos = []) => {
  const previous = new Map(
    (previousPhotos ?? [])
      .filter((photo) => photo?.id != null && typeof photo.dhash === 'string')
      .map((photo) => [String(photo.id), photo.dhash]),
  );

  const next = [];
  for (const photo of photos) {
    const fallback = previous.get(String(photo.id));
    const url = thumbnailUrl(photo);
    if (!url) {
      next.push(fallback ? { ...photo, dhash: fallback } : photo);
      continue;
    }

    try {
      next.push({ ...photo, dhash: dHashFromJpeg(await fetchJpeg(url)) });
    } catch (error) {
      if (fallback) {
        console.warn(`Keeping existing dHash for ${photo.id}: ${error.message}`);
        next.push({ ...photo, dhash: fallback });
      } else {
        console.warn(`Could not hash ${photo.id}: ${error.message}`);
        next.push(photo);
      }
    }
  }

  return next;
};
