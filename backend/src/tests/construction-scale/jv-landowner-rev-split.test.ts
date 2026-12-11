import { allocateJvLandownerRevSplit } from '../../modules/construction-scale/jv-landowner-rev-split';

describe('allocateJvLandownerRevSplit', () => {
  it('allocates 62%/33% and residual cleanly with penny-exact sum', () => {
    expect(allocateJvLandownerRevSplit(1000)).toEqual({
      developerShareInr: 620.0,
      landownerShareInr: 330.0,
      statutoryLevyInr: 50.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateJvLandownerRevSplit(-1)).toThrow('grossAmount');
  });
});
