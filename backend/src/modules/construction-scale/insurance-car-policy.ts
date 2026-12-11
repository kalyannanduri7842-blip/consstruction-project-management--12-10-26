export interface InsuranceCarPolicySplit {
  civilWorksCoverInr: number;
  thirdPartyLiabilityInr: number;
  policyGstInr: number;
}

/**
 * Allocates project CAR policy premium into works cover, third-party, and GST.
 */
export function allocateInsuranceCarPolicy(grossAmount: number): InsuranceCarPolicySplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const civilWorksCoverInr = Number((grossAmount * (72 / 100)).toFixed(2));
  const thirdPartyLiabilityInr = Number((grossAmount * (10 / 100)).toFixed(2));
  const policyGstInr = Number(Math.max(0, grossAmount - civilWorksCoverInr - thirdPartyLiabilityInr).toFixed(2));
  return { civilWorksCoverInr, thirdPartyLiabilityInr, policyGstInr };
}
