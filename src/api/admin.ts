// Client of the admin panel endpoints (/api/v1/admin and the admin parts of other routers).
// See backend/docs/admin-panel-api.md.
import { API_URL, authorizedFetch } from '@/api/auth/auth';
import type { ValidationProfile } from '@/api/validationProfiles';

export type Level = 'low' | 'medium' | 'high' | 'fast' | 'slow' | 'basic' | 'good' | 'best';

export type UserSummary = {
  id: string;
  email: string;
  name: string;
  surname: string | null;
};

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type AuditEntry = {
  id: string;
  created_at: string;
  actor_id: string | null;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  entity_label: string | null;
  setting_key: string | null;
  old_value: unknown;
  new_value: unknown;
  target_user_id: string | null;
  details: Record<string, unknown> | null;
};

export type SystemStatus = {
  pipeline_status: 'operational' | 'degraded';
  notices: string[];
};

export type AnalysisStage = 'anonymization' | 'ai_analysis' | 'strict_rules' | 'type_detection';

export type Stage = {
  stage: AnalysisStage;
  enabled: boolean;
  user_can_skip: boolean;
  can_disable: boolean;
  user_skippable: boolean;
  last_changed_at: string | null;
};

export type AiModel = {
  name: string;
  enabled: boolean;
  is_default: boolean;
  configured: boolean;
  available: boolean;
  usage_count: number;
  recommended: boolean;
  description: string | null;
  cost: 'low' | 'medium' | 'high' | null;
  speed: 'fast' | 'medium' | 'slow' | null;
  quality: 'basic' | 'good' | 'best' | null;
};

export type GlobalRule = {
  id: string;
  name: string;
  description: string | null;
  rule_type: string;
  field_name: string | null;
  severity: 'error' | 'warning' | 'info';
  is_active: boolean;
  order: number;
};

export type GlobalProfile = {
  id: string;
  name: string;
  description: string | null;
  document_type: string;
  is_active: boolean;
  rules: GlobalRule[];
  rule_count: number;
  active_rule_count: number;
  critical_rule_count: number;
  usage_count: number;
  last_changed_at: string | null;
};

export type PipelineStep = {
  key: 'ocr' | AnalysisStage;
  status: 'always_on' | 'on' | 'user_choice' | 'skipped';
};

export type AdminSettings = {
  models: AiModel[];
  default_model: string | null;
  stages: Stage[];
  global_profiles: GlobalProfile[];
  effective_pipeline: PipelineStep[];
  last_change: AuditEntry | null;
};

export type Overview = {
  status: SystemStatus;
  counts: {
    analyses_24h: number;
    failed_24h: number;
    users: number;
    models_enabled: number;
    models_total: number;
    global_profiles_enabled: number;
    global_profiles_total: number;
  };
  stages: Stage[];
  log_lines_today: number;
  last_change: AuditEntry | null;
};

export type StageOutcome = { status: 'completed' | 'skipped' | 'pending'; reason?: string };

export type AdminAnalysis = {
  id: string;
  document_id: string;
  document_filename: string;
  owner: UserSummary;
  requested_by_id: string | null;
  status: string;
  processing_stage: string;
  detected_document_type: string | null;
  ai_model: string | null;
  ai_analysis_skipped: boolean;
  custom_profile_name: string | null;
  irregularities_count: Record<string, number>;
  formal_error_count: number | null;
  formal_warning_count: number | null;
  stages: Record<string, StageOutcome>;
  error_message: string | null;
  created_at: string;
  queued_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
};

export type UserRole = 'admin' | 'user';
export type UserStatus = 'verified' | 'unverified' | 'inactive';
export type UserSort = 'last_active' | 'created' | 'email' | 'analyses';

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  surname: string | null;
  company: string | null;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login_at: string | null;
  last_active_at: string | null;
  documents_count: number;
  analyses_count: number;
  profiles_count: number;
  status: UserStatus;
};

export type AdminUserDetail = AdminUser & {
  failed_analyses_count: number;
  formal_issues_count: number;
  ai_issues_count: number;
  irregularities_count: number;
};

export type AdminPrivateProfile = {
  id: string;
  owner_id: string | null;
  owner: UserSummary | null;
  name: string;
  description: string | null;
  document_type: string | null;
  revision: number;
  blocked_by_admin: boolean;
  blocked_at: string | null;
  updated_at: string | null;
  rule_count: number;
  critical_rule_count: number;
  usage_count: number;
};

export type LogEntry = {
  timestamp: string;
  level: string;
  source: string;
  service: string;
  message: string;
  fields: Record<string, unknown>;
};

export type LogPage = {
  items: LogEntry[];
  next_before: string | null;
  lines_today: number;
};

/** Error of the API with the backend's `code` and extra fields (e.g. dependent rules). */
export class AdminApiError extends Error {
  status: number;
  code: string | null;
  body: Record<string, unknown>;

  constructor(message: string, status: number, body: Record<string, unknown>) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = typeof body.code === 'string' ? body.code : null;
    this.body = body;
  }
}

type Query = Record<string, string | number | boolean | string[] | null | undefined>;

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else params.append(key, String(value));
  });
  const search = params.toString();
  return `${API_URL}/api/v1${path}${search ? `?${search}` : ''}`;
}

async function send(path: string, init: RequestInit = {}, query?: Query): Promise<Response> {
  const response = await authorizedFetch(withQuery(path, query), init);
  if (response.ok) return response;

  const body = ((await response.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const detail = body.detail;
  const message =
    typeof detail === 'string'
      ? detail
      : Array.isArray(detail) && typeof detail[0]?.msg === 'string'
        ? (detail[0].msg as string)
        : 'Could not complete the request.';
  throw new AdminApiError(message, response.status, body);
}

async function request<T>(path: string, init: RequestInit = {}, query?: Query): Promise<T> {
  const response = await send(path, init, query);
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

function json(method: string, data: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}

function filenameFromDisposition(header: string | null, fallback: string): string {
  const match = header?.match(/filename="?([^";]+)"?/i);
  return match?.[1] ?? fallback;
}

/** Downloads a file answered by the API (CSV export, log file). */
async function download(path: string, query: Query, fallbackName: string): Promise<void> {
  const response = await send(path, {}, query);
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filenameFromDisposition(
    response.headers.get('Content-Disposition'),
    fallbackName,
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const ADMIN_QUERY = ['admin'] as const;
export const adminKeys = {
  status: [...ADMIN_QUERY, 'status'] as const,
  overview: [...ADMIN_QUERY, 'overview'] as const,
  settings: [...ADMIN_QUERY, 'settings'] as const,
  analyses: (filters: AnalysisFilters) => [...ADMIN_QUERY, 'analyses', filters] as const,
  users: (filters: UserFilters) => [...ADMIN_QUERY, 'users', filters] as const,
  user: (id: string) => [...ADMIN_QUERY, 'user', id] as const,
  userProfiles: (id: string) => [...ADMIN_QUERY, 'user-profiles', id] as const,
  audit: (filters: AuditFilters) => [...ADMIN_QUERY, 'audit', filters] as const,
  logs: (filters: LogFilters) => [...ADMIN_QUERY, 'logs', filters] as const,
  logSources: [...ADMIN_QUERY, 'log-sources'] as const,
  privateProfile: (id: string) => [...ADMIN_QUERY, 'private-profile', id] as const,
};

// Overview and status

export const getSystemStatus = () => request<SystemStatus>('/admin/status');
export const getOverview = () => request<Overview>('/admin/overview');

export type AnalysisFilters = {
  page?: number;
  page_size?: number;
  q?: string;
  owner_id?: string;
  status?: string[];
  model?: string;
  since_hours?: number;
};

export const listAnalyses = (filters: AnalysisFilters) =>
  request<Page<AdminAnalysis>>('/admin/analyses', {}, filters);

// Settings

export const getSettings = () => request<AdminSettings>('/admin/settings');

export const setModelEnabled = (name: string, enabled: boolean) =>
  request<AiModel>(`/admin/ai-models/${encodeURIComponent(name)}`, json('PATCH', { enabled }));

export const setDefaultModel = (name: string) =>
  request<AiModel>('/admin/ai-models/default', json('PUT', { name }));

export const updateStage = (
  stage: AnalysisStage,
  changes: { enabled?: boolean; user_can_skip?: boolean },
) => request<Stage>(`/admin/stages/${stage}`, json('PATCH', changes));

export const setGlobalProfileActive = (id: string, isActive: boolean, replace = false) =>
  request<{ profile: GlobalProfile; replaced_profile: { id: string; name: string } | null }>(
    `/validation-profiles/${id}/status`,
    json('PATCH', { is_active: isActive, replace }),
  );

export const setGlobalRuleActive = (
  profileId: string,
  ruleId: string,
  isActive: boolean,
  force = false,
) =>
  request<{ profile_id: string; changed_rules: GlobalRule[] }>(
    `/validation-profiles/${profileId}/rules/${ruleId}/status`,
    json('PATCH', { is_active: isActive, force }),
  );

export type AuditFilters = { page?: number; page_size?: number; user_id?: string };

export const listAudit = (filters: AuditFilters) =>
  request<Page<AuditEntry>>('/admin/audit', {}, filters);

// Users

export type UserFilters = {
  page?: number;
  page_size?: number;
  q?: string;
  role?: UserRole | '';
  sort?: UserSort;
};

export const listUsers = (filters: UserFilters) =>
  request<Page<AdminUser>>('/admin/users', {}, filters);

export const exportUsers = (filters: UserFilters) =>
  download('/admin/users/export.csv', { ...filters, page: undefined }, 'users.csv');

export const getUser = (id: string) => request<AdminUserDetail>(`/admin/users/${id}`);

export const listUserProfiles = (ownerId: string) =>
  request<AdminPrivateProfile[]>('/validation-profiles/custom', {}, { owner_id: ownerId });

export const getPrivateProfile = (id: string) =>
  request<ValidationProfile & { blocked_by_admin?: boolean }>(`/validation-profiles/custom/${id}`);

export const deletePrivateProfile = (id: string) =>
  request<void>(`/validation-profiles/custom/${id}`, { method: 'DELETE' });

export const setPrivateProfileBlocked = (id: string, blocked: boolean) =>
  request<AdminPrivateProfile>(
    `/validation-profiles/custom/${id}/block`,
    json('PATCH', { blocked }),
  );

// Logs

export type LogFilters = {
  level?: string;
  source?: string;
  q?: string;
  since_minutes?: number;
  before?: string;
  limit?: number;
};

export const readLogs = (filters: LogFilters) => request<LogPage>('/admin/logs', {}, filters);
export const listLogSources = () => request<string[]>('/admin/logs/sources');
export const downloadLogs = (filters: LogFilters) =>
  download('/admin/logs/download', { ...filters, limit: undefined }, 'cerberdoc.log');
