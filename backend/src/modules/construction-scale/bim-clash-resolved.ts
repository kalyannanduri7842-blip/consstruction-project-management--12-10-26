export interface BimClashResolvedKpi {
  resolvedClashes: number;
  detectedClashes: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks percentage of Navisworks clash detections cleared pre-pour.
 */
export function computeBimClashResolved(resolvedClashes: number, detectedClashes: number): BimClashResolvedKpi {
  if (resolvedClashes < 0 || detectedClashes <= 0) {
    throw new Error('resolvedClashes must be non-negative and detectedClashes strictly positive');
  }
  const ratePct = Number(((resolvedClashes / detectedClashes) * 100).toFixed(2));
  return {
    resolvedClashes,
    detectedClashes,
    ratePct,
    meetsTarget: ratePct >= 95,
  };
}
