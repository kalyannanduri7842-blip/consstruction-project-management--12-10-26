export interface GreenConcreteFlyashKpi {
  scmConcreteM3: number;
  totalConcreteM3: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks eco-friendly SCM concrete volume vs total poured m3.
 */
export function computeGreenConcreteFlyash(scmConcreteM3: number, totalConcreteM3: number): GreenConcreteFlyashKpi {
  if (scmConcreteM3 < 0 || totalConcreteM3 <= 0) {
    throw new Error('scmConcreteM3 must be non-negative and totalConcreteM3 strictly positive');
  }
  const ratePct = Number(((scmConcreteM3 / totalConcreteM3) * 100).toFixed(2));
  return {
    scmConcreteM3,
    totalConcreteM3,
    ratePct,
    meetsTarget: ratePct >= 30,
  };
}
