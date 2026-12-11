import { allocateProjectBoqCapexSplit } from '../../modules/construction-scale/project-boq-capex-split';

describe('allocateProjectBoqCapexSplit', () => {
  it('allocates 58%/27% and residual cleanly with penny-exact sum', () => {
    expect(allocateProjectBoqCapexSplit(1000)).toEqual({
      materialProcureInr: 580.0,
      tradeLaborInr: 270.0,
      plantAndOverheadInr: 150.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateProjectBoqCapexSplit(-1)).toThrow('grossAmount');
  });
});
