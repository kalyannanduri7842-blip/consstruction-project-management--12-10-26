import { evaluateRmcTransitAge } from '../../modules/construction-scale/rmc-transit-age';

describe('evaluateRmcTransitAge', () => {
  it('classifies NORMAL, WARNING (>= 75), and CRITICAL (>= 95) mins', () => {
    expect(evaluateRmcTransitAge(45.0).severity).toBe('NORMAL');
    expect(evaluateRmcTransitAge(85.0).severity).toBe('WARNING');
    const crit = evaluateRmcTransitAge(114.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateRmcTransitAge(-1)).toThrow('transitMins');
  });
});
