export interface AsBuiltOmDossierInput {
  asBuiltsSubmitted: boolean;
  omManualsDelivered: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Gates final Defect Liability release on redline As-Builts & O&M manuals.
 */
export function verifyAsBuiltOmDossier(input: AsBuiltOmDossierInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.asBuiltsSubmitted) blockers.push('AS_BUILTS_PENDING');
  if (!input.omManualsDelivered) blockers.push('OM_MANUAL_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
