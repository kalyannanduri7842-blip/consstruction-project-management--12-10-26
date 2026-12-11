import { calculateRaBillRetention } from '../../modules/construction-scale/ra-bill-retention';

describe('calculateRaBillRetention', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateRaBillRetention(0).netPayable).toBe(0);
    const billed = calculateRaBillRetention(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(0.5);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateRaBillRetention(-5)).toThrow('grossBillInr');
  });
});
