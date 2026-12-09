import type { DocumentCheck, DocumentClause, DocumentRule } from '@/api/validationProfiles';

export const MAX_CHECKS = 6;

export function emptyCheck(): DocumentCheck {
  return { kind: 'phrase', present: true, value: '' };
}

export function emptyClause(): DocumentClause {
  return { mode: 'all', checks: [emptyCheck()] };
}

export function documentRuleIsComplete(rule: DocumentRule): boolean {
  return [rule.assertion, rule.when].every(
    (clause) =>
      !clause || (clause.checks.length > 0 && clause.checks.every((check) => check.value.trim())),
  );
}
