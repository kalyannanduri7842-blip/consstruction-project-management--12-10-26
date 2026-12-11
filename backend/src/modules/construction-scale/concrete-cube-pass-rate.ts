export interface ConcreteCubePassRateKpi {
  passedBatches: number;
  testedBatches: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures percentage of concrete batches passing 28d cube testing.
 */
export function computeConcreteCubePassRate(passedBatches: number, testedBatches: number): ConcreteCubePassRateKpi {
  if (passedBatches < 0 || testedBatches <= 0) {
    throw new Error('passedBatches must be non-negative and testedBatches strictly positive');
  }
  const ratePct = Number(((passedBatches / testedBatches) * 100).toFixed(2));
  return {
    passedBatches,
    testedBatches,
    ratePct,
    meetsTarget: ratePct >= 98,
  };
}
