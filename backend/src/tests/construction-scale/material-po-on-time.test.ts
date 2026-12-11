import { computeMaterialPoOnTime } from '../../modules/construction-scale/material-po-on-time';

describe('computeMaterialPoOnTime', () => {
  it('computes ratio KPI against 92% SLA benchmark', () => {
    expect(computeMaterialPoOnTime(96, 100).meetsTarget).toBe(true);
    expect(computeMaterialPoOnTime(84, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeMaterialPoOnTime(10, 0)).toThrow('totalPos');
  });
});
