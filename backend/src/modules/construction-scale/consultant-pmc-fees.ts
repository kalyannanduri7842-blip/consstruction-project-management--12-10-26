export interface ConsultantPmcFeesSplit {
  structuralDesignInr: number;
  mepConsultancyInr: number;
  qsAuditFeeInr: number;
}

/**
 * Allocates monthly design & supervision consultancy billing across disciplines.
 */
export function allocateConsultantPmcFees(grossAmount: number): ConsultantPmcFeesSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const structuralDesignInr = Number((grossAmount * (40 / 100)).toFixed(2));
  const mepConsultancyInr = Number((grossAmount * (35 / 100)).toFixed(2));
  const qsAuditFeeInr = Number(Math.max(0, grossAmount - structuralDesignInr - mepConsultancyInr).toFixed(2));
  return { structuralDesignInr, mepConsultancyInr, qsAuditFeeInr };
}
