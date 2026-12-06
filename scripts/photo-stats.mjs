export const formatCount = (value) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  if (value >= 1_000) return `${Number((value / 1_000).toFixed(1))}K`;
  return `${value}`;
};

export const parseCount = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().replace(/,/g, '');
  const match = trimmed.match(/^(-?[\d.]+)\s*([KMB])?$/i);
  if (!match) return undefined;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return undefined;
  const suffix = (match[2] ?? '').toUpperCase();
  const multiplier = suffix === 'B' ? 1_000_000_000 : suffix === 'M' ? 1_000_000 : suffix === 'K' ? 1_000 : 1;
  return amount * multiplier;
};

export const combineTotals = (...profiles) => {
  const views = profiles.map((profile) => profile?.views);
  const downloads = profiles.map((profile) => profile?.downloads);
  const viewsOk = views.every((value) => typeof value === 'number' && Number.isFinite(value));
  const downloadsOk = downloads.every((value) => typeof value === 'number' && Number.isFinite(value));

  return {
    views: viewsOk ? views.reduce((sum, value) => sum + value, 0) : undefined,
    downloads: downloadsOk ? downloads.reduce((sum, value) => sum + value, 0) : undefined,
  };
};

export const labeledTotals = (totals) => ({
  views: totals.views,
  downloads: totals.downloads,
  viewLabel: totals.views == null ? undefined : `${formatCount(totals.views)} views`,
  downloadLabel: totals.downloads == null ? undefined : `${formatCount(totals.downloads)} downloads`,
});
