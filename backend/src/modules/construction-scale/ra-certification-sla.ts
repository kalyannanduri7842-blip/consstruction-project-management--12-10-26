export interface RaCertificationSlaKpi {
  timelyCertified: number;
  submittedBills: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks RA bills certified cleanly within contract timeline.
 */
export function computeRaCertificationSla(timelyCertified: number, submittedBills: number): RaCertificationSlaKpi {
  if (timelyCertified < 0 || submittedBills <= 0) {
    throw new Error('timelyCertified must be non-negative and submittedBills strictly positive');
  }
  const ratePct = Number(((timelyCertified / submittedBills) * 100).toFixed(2));
  return {
    timelyCertified,
    submittedBills,
    ratePct,
    meetsTarget: ratePct >= 90,
  };
}
