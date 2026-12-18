import { API_URL, authorizedFetch } from '@/api/auth/auth';
import type { DocumentType } from '@/api/generated/model/documentType';

export type RuleSeverity = 'error' | 'warning' | 'info';

type CommonRule = {
  name: string;
  description: string | null;
  severity: RuleSeverity;
  message: string | null;
};

export type RegexRule = CommonRule & {
  kind: 'regex_match';
  field_name: string;
  pattern: string;
  source_document_type?: DocumentType | null;
};
export type TextRule = CommonRule & { kind: 'document_contains'; phrase: string };
export type RedactedDataType =
  | 'date'
  | 'person'
  | 'email'
  | 'phone'
  | 'address'
  | 'identifier'
  | 'signature';
export type DocumentCheck = {
  kind: 'phrase' | 'regex';
  value: string;
  present: boolean;
  line_label?: string | null;
  redacted_data_type?: RedactedDataType | null;
};
export type DocumentClause = { mode: 'all' | 'any'; checks: DocumentCheck[] };
export type DocumentRule = CommonRule & {
  kind: 'document_rule';
  assertion: DocumentClause;
  when: DocumentClause | null;
};
export type ValidationRuleDraft =
  | (CommonRule & {
      kind: 'template';
      template_key: string;
      source_document_type?: DocumentType | null;
      format_pattern?: string | null;
      format_description?: string | null;
    })
  | (CommonRule & {
      kind: 'required_field';
      field_name: string;
      source_document_type?: DocumentType | null;
    })
  | TextRule
  | DocumentRule
  | RegexRule;

export type ValidationProfileWrite = {
  name: string;
  description: string | null;
  rules: ValidationRuleDraft[];
};

export type ValidationProfileSummary = Omit<ValidationProfileWrite, 'rules'> & {
  id: string;
  revision: number;
  /** Blocked by an administrator: kept, but it cannot start an analysis */
  blocked_by_admin?: boolean;
};

export type ValidationProfile = ValidationProfileSummary & { rules: ValidationRuleDraft[] };

export type TemplateRule = CommonRule & {
  key: string;
  field_name: string;
  rule_type: string;
  supports_format: boolean;
};

export type ProfileField = { key: string; label: string; supports_regex: boolean };
export type ProfileTemplate = {
  document_type: DocumentType;
  rules: TemplateRule[];
  fields: ProfileField[];
};

export type ProfileTemplateCatalog = {
  profiles: ProfileTemplate[];
  generation_available: boolean;
};

export type RuleExample = { value: string; expected: 'pass' | 'fail' | 'not_applicable' };
export type RuleExampleResult = {
  outcome: string;
  expected: RuleExample['expected'] | null;
};

type GeneratedRule = {
  pattern: string | null;
  explanation: string;
  examples: RuleExampleResult[];
};

export const PRIVATE_PROFILES_QUERY = ['private-validation-profiles'];

async function request<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const response = await authorizedFetch(`${API_URL}/api/v1/validation-profiles${path}`, {
    method,
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      detail?: string | { msg?: string }[];
    } | null;
    const message = typeof body?.detail === 'string' ? body.detail : body?.detail?.[0]?.msg;
    throw new Error(message || 'Could not complete the request.');
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export function listValidationProfiles() {
  return request<ValidationProfileSummary[]>('/custom');
}

export function getValidationProfile(id: string) {
  return request<ValidationProfile>(`/custom/${id}`);
}

export function listValidationTemplates() {
  return request<ProfileTemplateCatalog>('/templates');
}

export function createValidationProfile(data: ValidationProfileWrite) {
  return request<ValidationProfile>('/custom', 'POST', data);
}

export function updateValidationProfile(
  id: string,
  revision: number,
  data: ValidationProfileWrite,
) {
  return request<ValidationProfile>(`/custom/${id}`, 'PUT', { ...data, revision });
}

export function deleteValidationProfile(id: string) {
  return request<void>(`/custom/${id}`, 'DELETE');
}

export function testValidationRule(
  documentType: DocumentType | null,
  rule: RegexRule | TextRule | DocumentRule,
  examples: RuleExample[],
) {
  return request<RuleExampleResult[]>('/rules/test', 'POST', {
    document_type: documentType,
    rule,
    examples,
  });
}

export function generateDocumentRule(description: string, examples: RuleExample[]) {
  return request<{ rule: DocumentRule | null; explanation: string; examples: RuleExampleResult[] }>(
    '/rules/generate-document',
    'POST',
    { description, examples },
  );
}

export function generateValidationRule(
  documentType: DocumentType,
  fieldName: string,
  description: string,
  examples: RuleExample[],
) {
  return request<GeneratedRule>('/rules/generate', 'POST', {
    document_type: documentType,
    field_name: fieldName,
    description,
    examples,
  });
}
