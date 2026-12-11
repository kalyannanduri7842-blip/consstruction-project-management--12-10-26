import { allocateQaLabCostSplit } from '../../modules/construction-scale/qa-lab-cost-split';

describe('allocateQaLabCostSplit', () => {
  it('allocates 50%/25% and residual cleanly with penny-exact sum', () => {
    expect(allocateQaLabCostSplit(1000)).toEqual({
      concreteLabInr: 500.0,
      rebarTestingInr: 250.0,
      geotechNablInr: 250.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateQaLabCostSplit(-1)).toThrow('grossAmount');
  });
});
