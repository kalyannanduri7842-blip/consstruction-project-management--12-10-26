import { computeGreenConcreteFlyash } from '../../modules/construction-scale/green-concrete-flyash';

describe('computeGreenConcreteFlyash', () => {
  it('computes ratio KPI against 30% SLA benchmark', () => {
    expect(computeGreenConcreteFlyash(34, 100).meetsTarget).toBe(true);
    expect(computeGreenConcreteFlyash(22, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeGreenConcreteFlyash(10, 0)).toThrow('totalConcreteM3');
  });
});
