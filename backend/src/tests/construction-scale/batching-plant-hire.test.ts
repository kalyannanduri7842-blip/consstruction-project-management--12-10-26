import { calculateBatchingPlantHire } from '../../modules/construction-scale/batching-plant-hire';

describe('calculateBatchingPlantHire', () => {
  it('waives allowance up to 500 and calculates billable overage', () => {
    expect(calculateBatchingPlantHire(500).netPayable).toBe(0);
    const billed = calculateBatchingPlantHire(510);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(2124.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateBatchingPlantHire(-5)).toThrow('cubicMeters');
  });
});
