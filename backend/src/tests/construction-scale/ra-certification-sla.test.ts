import { computeRaCertificationSla } from '../../modules/construction-scale/ra-certification-sla';

describe('computeRaCertificationSla', () => {
  it('computes ratio KPI against 90% SLA benchmark', () => {
    expect(computeRaCertificationSla(94, 100).meetsTarget).toBe(true);
    expect(computeRaCertificationSla(82, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeRaCertificationSla(10, 0)).toThrow('submittedBills');
  });
});
