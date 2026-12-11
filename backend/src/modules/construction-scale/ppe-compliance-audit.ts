export interface PpeComplianceAuditKpi {
  compliantWorkers: number;
  auditedWorkers: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures worker headcounts passing full helmet/vest/shoe audits.
 */
export function computePpeComplianceAudit(compliantWorkers: number, auditedWorkers: number): PpeComplianceAuditKpi {
  if (compliantWorkers < 0 || auditedWorkers <= 0) {
    throw new Error('compliantWorkers must be non-negative and auditedWorkers strictly positive');
  }
  const ratePct = Number(((compliantWorkers / auditedWorkers) * 100).toFixed(2));
  return {
    compliantWorkers,
    auditedWorkers,
    ratePct,
    meetsTarget: ratePct >= 98,
  };
}
