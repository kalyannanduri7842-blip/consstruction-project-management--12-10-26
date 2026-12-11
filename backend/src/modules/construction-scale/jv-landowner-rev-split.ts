export interface JvLandownerRevSplitSplit {
  developerShareInr: number;
  landownerShareInr: number;
  statutoryLevyInr: number;
}

/**
 * Allocates joint development sales across developer share, landowner, and tax.
 */
export function allocateJvLandownerRevSplit(grossAmount: number): JvLandownerRevSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const developerShareInr = Number((grossAmount * (62 / 100)).toFixed(2));
  const landownerShareInr = Number((grossAmount * (33 / 100)).toFixed(2));
  const statutoryLevyInr = Number(Math.max(0, grossAmount - developerShareInr - landownerShareInr).toFixed(2));
  return { developerShareInr, landownerShareInr, statutoryLevyInr };
}
