import { evaluateCraneAnemometerWind } from '../../modules/construction-scale/crane-anemometer-wind';

describe('evaluateCraneAnemometerWind', () => {
  it('classifies NORMAL, WARNING (>= 40), and CRITICAL (>= 55) km/h', () => {
    expect(evaluateCraneAnemometerWind(24.0).severity).toBe('NORMAL');
    expect(evaluateCraneAnemometerWind(47.5).severity).toBe('WARNING');
    const crit = evaluateCraneAnemometerWind(66.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCraneAnemometerWind(-1)).toThrow('windKmh');
  });
});
