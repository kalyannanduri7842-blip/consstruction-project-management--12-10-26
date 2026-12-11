import { computeDigitalChecklistRate } from '../../modules/construction-scale/digital-checklist-rate';

describe('computeDigitalChecklistRate', () => {
  it('computes ratio KPI against 95% SLA benchmark', () => {
    expect(computeDigitalChecklistRate(99, 100).meetsTarget).toBe(true);
    expect(computeDigitalChecklistRate(87, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeDigitalChecklistRate(10, 0)).toThrow('totalPours');
  });
});
