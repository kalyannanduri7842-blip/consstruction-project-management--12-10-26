import { evaluateConfinedSpaceO2 } from '../../modules/construction-scale/confined-space-o2';

describe('evaluateConfinedSpaceO2', () => {
  it('classifies NORMAL, WARNING (<= 19.8), and CRITICAL (<= 19.2) %', () => {
    expect(evaluateConfinedSpaceO2(27.72).severity).toBe('NORMAL');
    expect(evaluateConfinedSpaceO2(19.5).severity).toBe('WARNING');
    const crit = evaluateConfinedSpaceO2(13.44);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateConfinedSpaceO2(-1)).toThrow('oxygenPct');
  });
});
