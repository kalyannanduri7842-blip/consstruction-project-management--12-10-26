import { calculateVariationEscalationFee } from '../../modules/construction-scale/variation-escalation-fee';

describe('calculateVariationEscalationFee', () => {
  it('waives allowance up to 5 and calculates billable overage', () => {
    expect(calculateVariationEscalationFee(5).netPayable).toBe(0);
    const billed = calculateVariationEscalationFee(15);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(125000.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateVariationEscalationFee(-5)).toThrow('indexPointsGain');
  });
});
