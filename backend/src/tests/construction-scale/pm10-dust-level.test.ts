import { evaluatePm10DustLevel } from '../../modules/construction-scale/pm10-dust-level';

describe('evaluatePm10DustLevel', () => {
  it('classifies NORMAL, WARNING (>= 150), and CRITICAL (>= 250) ug/m3', () => {
    expect(evaluatePm10DustLevel(90.0).severity).toBe('NORMAL');
    expect(evaluatePm10DustLevel(200.0).severity).toBe('WARNING');
    const crit = evaluatePm10DustLevel(300.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluatePm10DustLevel(-1)).toThrow('pm10UgM3');
  });
});
