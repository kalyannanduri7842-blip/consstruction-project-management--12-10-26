import { evaluateSoilProctorDensity } from '../../modules/construction-scale/soil-proctor-density';

describe('evaluateSoilProctorDensity', () => {
  it('classifies NORMAL, WARNING (<= 96), and CRITICAL (<= 92) %', () => {
    expect(evaluateSoilProctorDensity(134.4).severity).toBe('NORMAL');
    expect(evaluateSoilProctorDensity(94.0).severity).toBe('WARNING');
    const crit = evaluateSoilProctorDensity(64.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateSoilProctorDensity(-1)).toThrow('compactionPct');
  });
});
