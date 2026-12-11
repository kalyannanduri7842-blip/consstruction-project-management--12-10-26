import { allocateHseBudgetSplitter } from '../../modules/construction-scale/hse-budget-splitter';

describe('allocateHseBudgetSplitter', () => {
  it('allocates 45%/20% and residual cleanly with penny-exact sum', () => {
    expect(allocateHseBudgetSplitter(1000)).toEqual({
      ppeInventoryInr: 450.0,
      inductionTrainingInr: 200.0,
      barricadeSafetyInr: 350.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateHseBudgetSplitter(-1)).toThrow('grossAmount');
  });
});
