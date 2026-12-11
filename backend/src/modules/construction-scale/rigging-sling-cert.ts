export interface RiggingSlingCertInput {
  tpiCertValid: boolean;
  shacklePinsChecked: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Prohibits heavy tandem picks using uncertified wire slings.
 */
export function verifyRiggingSlingCert(input: RiggingSlingCertInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.tpiCertValid) blockers.push('TPI_EXPIRED');
  if (!input.shacklePinsChecked) blockers.push('RIGGING_DAMAGED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
