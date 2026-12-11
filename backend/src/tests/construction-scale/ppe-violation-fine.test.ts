import { calculatePpeViolationFine } from '../../modules/construction-scale/ppe-violation-fine';

describe('calculatePpeViolationFine', () => {
  it('waives allowance up to 1 and calculates billable overage', () => {
    expect(calculatePpeViolationFine(1).netPayable).toBe(0);
    const billed = calculatePpeViolationFine(11);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(25000);
  });

  it('guards against negative inputs', () => {
    expect(() => calculatePpeViolationFine(-5)).toThrow('violations');
  });
});
