export interface ScaffoldGreenTagInput {
  greenTagCurrent: boolean;
  toeBoardsSecured: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Allows trade elevation access only on active green-tagged scaffolds.
 */
export function verifyScaffoldGreenTag(input: ScaffoldGreenTagInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.greenTagCurrent) blockers.push('SCAFFOLD_RED_TAGGED');
  if (!input.toeBoardsSecured) blockers.push('TOE_BOARDS_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
