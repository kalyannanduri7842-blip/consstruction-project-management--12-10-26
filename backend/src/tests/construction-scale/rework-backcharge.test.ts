import { calculateReworkBackcharge } from '../../modules/construction-scale/rework-backcharge';

describe('calculateReworkBackcharge', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateReworkBackcharge(0).netPayable).toBe(0);
    const billed = calculateReworkBackcharge(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(41300.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateReworkBackcharge(-5)).toThrow('openSnags');
  });
});
