import { computeGreenBuildingWaste } from '../../modules/construction-scale/green-building-waste';

describe('computeGreenBuildingWaste', () => {
  it('computes ratio KPI against 75% SLA benchmark', () => {
    expect(computeGreenBuildingWaste(79, 100).meetsTarget).toBe(true);
    expect(computeGreenBuildingWaste(67, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeGreenBuildingWaste(10, 0)).toThrow('totalWasteTons');
  });
});
