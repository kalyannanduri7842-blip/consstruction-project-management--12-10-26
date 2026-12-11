export interface ProjectBoqCapexSplitSplit {
  materialProcureInr: number;
  tradeLaborInr: number;
  plantAndOverheadInr: number;
}

/**
 * Allocates monthly site package budget across materials, trades, and plant.
 */
export function allocateProjectBoqCapexSplit(grossAmount: number): ProjectBoqCapexSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const materialProcureInr = Number((grossAmount * (58 / 100)).toFixed(2));
  const tradeLaborInr = Number((grossAmount * (27 / 100)).toFixed(2));
  const plantAndOverheadInr = Number(Math.max(0, grossAmount - materialProcureInr - tradeLaborInr).toFixed(2));
  return { materialProcureInr, tradeLaborInr, plantAndOverheadInr };
}
