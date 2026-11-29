import type { AnalysisReportResponse, ValidationIssue } from '@/api/generated/model';

export type FormalOutcome = 'pass' | 'fail' | 'unknown' | 'not_applicable' | 'error';

export const outcomeLabels: Record<FormalOutcome, string> = {
  pass: 'Passed',
  fail: 'Issue found',
  unknown: 'Manual review',
  not_applicable: 'Not required',
  error: 'Unavailable',
};
// Interface labels stay in English; document findings are written in Polish.
const fieldLabels: Record<string, string> = {
  has_date: 'Data dokumentu',
  has_principal_section: 'Mocodawca',
  has_attorney_section: 'Pełnomocnik',
  has_authorization_scope_section: 'Zakres umocowania',
  has_parties_section: 'Oznaczenie stron',
  has_subject_section: 'Przedmiot umowy',
  has_court_section: 'Oznaczenie sądu',
  has_claim_section: 'Żądanie pozwu',
  has_justification_section: 'Uzasadnienie',
  has_signature: 'Podpis',
  has_attachments_section: 'Załączniki',
  has_text: 'Treść dokumentu',
  document_type: 'Rodzaj dokumentu',
};
const reasonMessages: Record<string, string> = {
  VALUE_FOUND: 'Ten element jest wypełniony.',
  TEXT_FOUND: 'Odczytano treść dokumentu.',
  BOTH_PARTIES_FOUND: 'Znaleziono dane obu stron.',
  DOCUMENT_DATE_FOUND: 'Znaleziono poprawną datę dokumentu.',
  EXPLICIT_NO_TRANSACTIONS: 'Dokument wskazuje brak transakcji w tym okresie.',
  INVALID_OBSERVATION: 'Nie udało się odczytać zapisanych wyników. Uruchom analizę ponownie.',

  MASK_TYPE_MISMATCH:
    'Ukryta wartość dotyczy innego rodzaju danych. Sprawdź, czy to pole jest wypełnione.',
  UNRECOGNIZED_NUMBER: 'Nie udało się odczytać kwoty. Sprawdź ją w dokumencie.',
  UNRECOGNIZED_IDENTIFIER: 'Nie udało się odczytać oznaczenia lub numeru. Sprawdź go w dokumencie.',
  FIELD_LAYOUT_UNCERTAIN:
    'Nie można pewnie przypisać treści do tego pola. Sprawdź je w dokumencie.',
  VARIANT_FIELD_REVIEW:
    'Sprawdź, czy ten element występuje i jest potrzebny w tym rodzaju dokumentu.',
  TABLE_CONTENT_UNVERIFIED: 'Sprawdź, czy tabela zawiera wypełnione pozycje, a nie tylko nagłówki.',
  EMPTY_FIELD: 'To pole jest puste. Uzupełnij je w dokumencie.',
  INVALID_DATE: 'Ta data jest niepoprawna. Sprawdź dzień, miesiąc i rok.',
  REDACTED_PRESENCE_CONFIRMED:
    'Pole jest wypełnione. Jego treść została ukryta dla ochrony danych.',
  MASKED_CONTENT_UNVERIFIABLE:
    'Pole jest wypełnione, ale jego treść jest ukryta. Sprawdź poprawność w oryginale.',
  REDACTED_VALUE: 'Treść tego pola jest ukryta. Sprawdź ją w oryginale dokumentu.',
  REDACTED_DATE: 'Data jest ukryta. Jej poprawność możesz sprawdzić w oryginale dokumentu.',
  REDACTED_PARTY: 'Dane osoby są ukryte. Sprawdź je w oryginale dokumentu.',
  PARTY_FIELD_EMPTY: 'Dane co najmniej jednej ze stron są puste. Uzupełnij je w dokumencie.',
  PARTY_NOT_FOUND: 'Nie znaleziono danych obu stron. Sprawdź, czy dokument je zawiera.',
  PARTIES_UNCERTAIN: 'Sprawdź, czy dokument zawiera dane obu stron.',
  SIGNATURE_REQUIRES_VISUAL_REVIEW:
    'Sprawdź na oryginale dokumentu, czy znajduje się wymagany podpis.',
  LOW_OCR_CONFIDENCE: 'Ten fragment jest trudny do odczytania. Sprawdź go w oryginale dokumentu.',
  CONFLICTING_CANDIDATES:
    'Znaleziono różne informacje dotyczące tego pola. Sprawdź, która jest właściwa.',
  CONFLICTING_DATES: 'Znaleziono różne daty. Sprawdź, która jest datą dokumentu.',
  UNRECOGNIZED_DATE: 'Nie udało się odczytać daty. Sprawdź ją w dokumencie.',
  INSUFFICIENT_VALUE: 'Sprawdź, czy to pole zawiera wszystkie potrzebne informacje.',
  SCOPE_NOT_ESTABLISHED: 'Sprawdź, czy opisano, do jakich czynności upoważniono pełnomocnika.',
  LAYOUT_UNAVAILABLE:
    'Nie udało się dokładnie odczytać układu dokumentu. Sprawdź ten element ręcznie.',
  UNREADABLE_PAGE:
    'Nie odczytano tekstu z przynajmniej jednej strony. Sprawdź, czy jest pusta, czy wymaga wyraźniejszej kopii.',
  INSUFFICIENT_TEXT: 'Odczytano zbyt mało treści. Spróbuj przesłać wyraźniejszą kopię dokumentu.',
  NO_TEXT: 'Nie udało się odczytać dokumentu. Spróbuj przesłać wyraźniejszą kopię.',
  AZURE_OCR_REQUIRED: 'Nie udało się odczytać dokumentu. Uruchom analizę ponownie.',
  LEGACY_EXTRACTION: 'Uruchom analizę ponownie, aby sprawdzić ten element.',
  ATTACHMENT_CONTENT_UNVERIFIED: 'Sprawdź, czy dołączono wszystkie wymienione załączniki.',
  UNSUPPORTED_PROFILE: 'Nie sprawdzamy jeszcze tego rodzaju dokumentów.',
  DOCUMENT_TYPE_UNCERTAIN:
    'Nie udało się pewnie ustalić rodzaju dokumentu. Wybierz jego typ i uruchom analizę ponownie.',
  NO_ATTACHMENT_REQUIREMENT: 'Nie znaleziono informacji o wymaganych załącznikach.',
  INVALID_RULE_CONFIG: 'Nie udało się sprawdzić tego elementu. Spróbuj ponownie później.',
  UNKNOWN_RULE_TYPE: 'Nie udało się sprawdzić tego elementu. Spróbuj ponownie później.',
  VALUE_UNAVAILABLE: 'Nie udało się odczytać wartości tego pola. Sprawdź ją w dokumencie.',
  PATTERN_MISMATCH: 'Wartość ma nieprawidłowy format. Sprawdź ją w dokumencie.',
  DATE_OUT_OF_RANGE: 'Data znajduje się poza dozwolonym zakresem. Sprawdź ją w dokumencie.',
};

export function displayMessage(check: {
  outcome: FormalOutcome;
  reason_code?: string;
  message?: string;
}) {
  if (check.reason_code && Object.hasOwn(reasonMessages, check.reason_code)) {
    return reasonMessages[check.reason_code];
  }
  if (check.message?.trim()) return check.message;
  switch (check.outcome) {
    case 'pass':
      return 'Ten element jest obecny i spełnia sprawdzane wymaganie.';
    case 'not_applicable':
      return 'Ten element nie jest wymagany w tym sprawdzeniu.';
    case 'error':
      return 'Nie udało się sprawdzić tego elementu. Spróbuj ponownie później.';
    case 'unknown':
      return 'Sprawdź ten element w oryginale dokumentu.';
    default:
      return 'Brakuje wymaganych informacji lub nie spełniają one wymagania. Sprawdź ten element w dokumencie.';
  }
}

export function displayLabel(ruleName: string, fieldName?: string | null): string {
  return (
    fieldLabels[fieldName ?? ''] ??
    (ruleName === 'Formal validation profile' ? 'Rodzaj dokumentu' : ruleName)
  );
}

export function normalizeValidationIssue(issue: ValidationIssue) {
  const value = issue.details?.outcome;
  const outcome: FormalOutcome =
    typeof value === 'string' && Object.hasOwn(outcomeLabels, value)
      ? (value as FormalOutcome)
      : issue.severity === 'error'
        ? 'fail'
        : 'unknown';
  const reason_code =
    typeof issue.details?.reason_code === 'string'
      ? issue.details.reason_code
      : issue.rule_name === 'Formal validation profile'
        ? 'UNSUPPORTED_PROFILE'
        : undefined;
  return { outcome, reason_code, message: issue.message };
}

export type FormalCheck = {
  rule_id: string;
  rule_name: string;
  field_name?: string | null;
  applies_to?: string | null;
  source_document_type?: string | null;
  outcome: FormalOutcome;
  severity: string;
  reason_code?: string;
  message?: string;
  evidence: { text: string; page?: number | null }[];
};
export type FormalSummary = {
  schema_version?: number;
  validation_status?: string;
  rule_results?: FormalCheck[];
  profile_name?: string;
  custom_profile_id?: string;
  custom_profile_revision?: number;
};
export type FormalRow = { check: FormalCheck; issueIndex: number | null };

function issueEvidence(issue: ValidationIssue): FormalCheck['evidence'] {
  const evidence = issue.details?.evidence;
  if (!Array.isArray(evidence)) return [];
  return evidence.flatMap((entry: unknown) => {
    if (!entry || typeof entry !== 'object' || !('text' in entry)) return [];
    if (typeof entry.text !== 'string') return [];
    const page = 'page' in entry && typeof entry.page === 'number' ? entry.page : undefined;
    return [{ text: entry.text, page }];
  });
}

export function formalReportRows(report?: AnalysisReportResponse) {
  const summary = (report?.summary ?? {}) as FormalSummary;
  const modern = summary.schema_version === 2 && Array.isArray(summary.rule_results);
  const issues = [...(report?.errors ?? []), ...(report?.warnings ?? [])];
  const unused = new Set(issues.map((_, index) => index));
  const rows: FormalRow[] = (modern ? (summary.rule_results ?? []) : []).map((check) => {
    const candidates = [...unused].filter((index) => {
      const issue = issues[index];
      if (normalizeValidationIssue(issue).outcome !== check.outcome) return false;
      return typeof issue.details?.rule_id === 'string'
        ? issue.details.rule_id === check.rule_id
        : issue.rule_name === check.rule_name && issue.field_name === check.field_name;
    });
    const issueIndex =
      candidates.find(
        (index) =>
          issues[index].field_name === check.field_name &&
          issues[index].rule_name === check.rule_name &&
          normalizeValidationIssue(issues[index]).reason_code === check.reason_code,
      ) ??
      candidates.find((index) => issues[index].field_name === check.field_name) ??
      candidates[0] ??
      null;
    if (issueIndex !== null) unused.delete(issueIndex);
    return {
      check: {
        ...check,
        message: check.message || (issueIndex !== null ? issues[issueIndex].message : undefined),
      },
      issueIndex,
    };
  });
  for (const issueIndex of unused) {
    const issue = issues[issueIndex];
    rows.push({
      issueIndex,
      check: {
        rule_id: `issue-${issueIndex}`,
        rule_name: issue.rule_name,
        field_name: issue.field_name,
        severity: issue.severity,
        ...normalizeValidationIssue(issue),
        evidence: issueEvidence(issue),
      },
    });
  }
  // Keep clickable rows in the same order as viewer navigation (errors, then warnings).
  const actionable = rows
    .filter(
      ({ check, issueIndex }) =>
        issueIndex !== null || !['pass', 'not_applicable'].includes(check.outcome),
    )
    .sort((a, b) => (a.issueIndex ?? Infinity) - (b.issueIndex ?? Infinity));
  const remaining = rows.filter(
    ({ check, issueIndex }) =>
      issueIndex === null && ['pass', 'not_applicable'].includes(check.outcome),
  );
  return { summary, modern, rows, actionable, remaining };
}
