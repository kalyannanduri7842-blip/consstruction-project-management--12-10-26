import { calculateAfterhoursHoistOp } from '../../modules/construction-scale/afterhours-hoist-op';

describe('calculateAfterhoursHoistOp', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateAfterhoursHoistOp(0).netPayable).toBe(0);
    const billed = calculateAfterhoursHoistOp(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(9000);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateAfterhoursHoistOp(-5)).toThrow('hours');
  });
});
