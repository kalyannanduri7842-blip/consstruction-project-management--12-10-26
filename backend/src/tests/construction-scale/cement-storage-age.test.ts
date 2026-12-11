import { evaluateCementStorageAge } from '../../modules/construction-scale/cement-storage-age';

describe('evaluateCementStorageAge', () => {
  it('classifies NORMAL, WARNING (>= 75), and CRITICAL (>= 90) days', () => {
    expect(evaluateCementStorageAge(45.0).severity).toBe('NORMAL');
    expect(evaluateCementStorageAge(82.5).severity).toBe('WARNING');
    const crit = evaluateCementStorageAge(108.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCementStorageAge(-1)).toThrow('ageDays');
  });
});
