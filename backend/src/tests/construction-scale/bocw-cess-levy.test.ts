import { calculateBocwCessLevy } from '../../modules/construction-scale/bocw-cess-levy';

describe('calculateBocwCessLevy', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateBocwCessLevy(0).netPayable).toBe(0);
    const billed = calculateBocwCessLevy(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(0.1);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateBocwCessLevy(-5)).toThrow('workValueInr');
  });
});
