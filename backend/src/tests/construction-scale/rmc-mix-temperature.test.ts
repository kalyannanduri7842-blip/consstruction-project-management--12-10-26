import { evaluateRmcMixTemperature } from '../../modules/construction-scale/rmc-mix-temperature';

describe('evaluateRmcMixTemperature', () => {
  it('classifies NORMAL, WARNING (>= 30), and CRITICAL (>= 34) C', () => {
    expect(evaluateRmcMixTemperature(18.0).severity).toBe('NORMAL');
    expect(evaluateRmcMixTemperature(32.0).severity).toBe('WARNING');
    const crit = evaluateRmcMixTemperature(40.8);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateRmcMixTemperature(-1)).toThrow('mixTempC');
  });
});
