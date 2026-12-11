export interface FormworkDeshutterGateInput {
  cubeStrengthMet: boolean;
  structuralSignoff: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks slab formwork stripping before 14d strength & engineer signoff.
 */
export function verifyFormworkDeshutterGate(input: FormworkDeshutterGateInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.cubeStrengthMet) blockers.push('INSUFFICIENT_MPA');
  if (!input.structuralSignoff) blockers.push('ENGINEER_SIGNOFF_PENDING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
