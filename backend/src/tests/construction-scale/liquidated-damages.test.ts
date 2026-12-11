import { calculateLiquidatedDamages } from '../../modules/construction-scale/liquidated-damages';

describe('calculateLiquidatedDamages', () => {
  it('waives allowance up to 14 and calculates billable overage', () => {
    expect(calculateLiquidatedDamages(14).netPayable).toBe(0);
    const billed = calculateLiquidatedDamages(24);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(150000.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateLiquidatedDamages(-5)).toThrow('delayDays');
  });
});
