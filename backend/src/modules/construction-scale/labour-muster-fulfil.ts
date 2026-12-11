export interface LabourMusterFulfilKpi {
  actualCrew: number;
  plannedCrew: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures actual mason/steel-fixer/MEP headcounts vs daily plan.
 */
export function computeLabourMusterFulfil(actualCrew: number, plannedCrew: number): LabourMusterFulfilKpi {
  if (actualCrew < 0 || plannedCrew <= 0) {
    throw new Error('actualCrew must be non-negative and plannedCrew strictly positive');
  }
  const ratePct = Number(((actualCrew / plannedCrew) * 100).toFixed(2));
  return {
    actualCrew,
    plannedCrew,
    ratePct,
    meetsTarget: ratePct >= 88,
  };
}
