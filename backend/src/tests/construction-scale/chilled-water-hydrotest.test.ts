import { evaluateChilledWaterHydrotest } from '../../modules/construction-scale/chilled-water-hydrotest';

describe('evaluateChilledWaterHydrotest', () => {
  it('classifies NORMAL, WARNING (>= 3), and CRITICAL (>= 7) %', () => {
    expect(evaluateChilledWaterHydrotest(1.8).severity).toBe('NORMAL');
    expect(evaluateChilledWaterHydrotest(5.0).severity).toBe('WARNING');
    const crit = evaluateChilledWaterHydrotest(8.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateChilledWaterHydrotest(-1)).toThrow('dropPct');
  });
});
