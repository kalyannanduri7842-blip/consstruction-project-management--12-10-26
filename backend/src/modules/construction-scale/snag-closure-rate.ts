export interface SnagClosureRateKpi {
  closedSnags: number;
  totalSnags: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks closed QA snags against total logged walkthrough defects.
 */
export function computeSnagClosureRate(closedSnags: number, totalSnags: number): SnagClosureRateKpi {
  if (closedSnags < 0 || totalSnags <= 0) {
    throw new Error('closedSnags must be non-negative and totalSnags strictly positive');
  }
  const ratePct = Number(((closedSnags / totalSnags) * 100).toFixed(2));
  return {
    closedSnags,
    totalSnags,
    ratePct,
    meetsTarget: ratePct >= 95,
  };
}
