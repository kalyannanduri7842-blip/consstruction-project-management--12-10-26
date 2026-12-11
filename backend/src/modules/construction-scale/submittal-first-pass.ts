export interface SubmittalFirstPassKpi {
  firstPassSubmittals: number;
  totalSubmittals: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks submittals approved as 'A/B' without major resubmission.
 */
export function computeSubmittalFirstPass(firstPassSubmittals: number, totalSubmittals: number): SubmittalFirstPassKpi {
  if (firstPassSubmittals < 0 || totalSubmittals <= 0) {
    throw new Error('firstPassSubmittals must be non-negative and totalSubmittals strictly positive');
  }
  const ratePct = Number(((firstPassSubmittals / totalSubmittals) * 100).toFixed(2));
  return {
    firstPassSubmittals,
    totalSubmittals,
    ratePct,
    meetsTarget: ratePct >= 82,
  };
}
