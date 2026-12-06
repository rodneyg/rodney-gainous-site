type ProfileTotals = {
  views?: number;
  downloads?: number;
};

export const formatCount = (value: number) => {
  if (!Number.isFinite(value)) return undefined;
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  if (value >= 1_000) return `${Number((value / 1_000).toFixed(1))}K`;
  return `${value}`;
};

export const combineTotals = (...profiles: ProfileTotals[]) => {
  const views = profiles.map((profile) => profile.views);
  const downloads = profiles.map((profile) => profile.downloads);
  const viewsOk = views.every((value) => typeof value === 'number' && Number.isFinite(value));
  const downloadsOk = downloads.every((value) => typeof value === 'number' && Number.isFinite(value));

  return {
    views: viewsOk ? views.reduce((sum, value) => sum + (value ?? 0), 0) : undefined,
    downloads: downloadsOk ? downloads.reduce((sum, value) => sum + (value ?? 0), 0) : undefined,
  };
};

export const labeledTotals = (totals: { views?: number; downloads?: number }) => ({
  views: totals.views,
  downloads: totals.downloads,
  viewLabel: totals.views == null ? undefined : `${formatCount(totals.views)} views`,
  downloadLabel: totals.downloads == null ? undefined : `${formatCount(totals.downloads)} downloads`,
});
