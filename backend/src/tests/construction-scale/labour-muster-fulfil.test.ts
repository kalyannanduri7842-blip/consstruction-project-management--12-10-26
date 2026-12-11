import { computeLabourMusterFulfil } from '../../modules/construction-scale/labour-muster-fulfil';

describe('computeLabourMusterFulfil', () => {
  it('computes ratio KPI against 88% SLA benchmark', () => {
    expect(computeLabourMusterFulfil(92, 100).meetsTarget).toBe(true);
    expect(computeLabourMusterFulfil(80, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeLabourMusterFulfil(10, 0)).toThrow('plannedCrew');
  });
});
