import { allocateDlpRetentionTranches } from '../../modules/construction-scale/dlp-retention-tranches';

describe('allocateDlpRetentionTranches', () => {
  it('allocates 50%/40% and residual cleanly with penny-exact sum', () => {
    expect(allocateDlpRetentionTranches(1000)).toEqual({
      practicalCompletionReleaseInr: 500.0,
      finalDlpReleaseInr: 400.0,
      snagDeductionReserveInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateDlpRetentionTranches(-1)).toThrow('grossAmount');
  });
});
