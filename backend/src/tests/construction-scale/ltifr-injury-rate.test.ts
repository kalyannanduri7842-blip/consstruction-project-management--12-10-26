import { evaluateLtifrInjuryRate } from '../../modules/construction-scale/ltifr-injury-rate';

describe('evaluateLtifrInjuryRate', () => {
  it('classifies NORMAL, WARNING (>= 1.2), and CRITICAL (>= 2.0) per_1M_hrs', () => {
    expect(evaluateLtifrInjuryRate(0.72).severity).toBe('NORMAL');
    expect(evaluateLtifrInjuryRate(1.6).severity).toBe('WARNING');
    const crit = evaluateLtifrInjuryRate(2.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateLtifrInjuryRate(-1)).toThrow('ltifr');
  });
});
