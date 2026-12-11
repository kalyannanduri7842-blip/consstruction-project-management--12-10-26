import { computeConcreteCubePassRate } from '../../modules/construction-scale/concrete-cube-pass-rate';

describe('computeConcreteCubePassRate', () => {
  it('computes ratio KPI against 98% SLA benchmark', () => {
    expect(computeConcreteCubePassRate(100.0, 100).meetsTarget).toBe(true);
    expect(computeConcreteCubePassRate(90, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeConcreteCubePassRate(10, 0)).toThrow('testedBatches');
  });
});
