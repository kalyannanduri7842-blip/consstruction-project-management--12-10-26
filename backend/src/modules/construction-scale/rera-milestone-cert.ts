export interface ReraMilestoneCertInput {
  architectCertSigned: boolean;
  caAuditVerified: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Gates escrow drawdowns on verified architect and structural certs.
 */
export function verifyReraMilestoneCert(input: ReraMilestoneCertInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.architectCertSigned) blockers.push('ARCHITECT_CERT_MISSING');
  if (!input.caAuditVerified) blockers.push('CA_ESCROW_UNVERIFIED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
