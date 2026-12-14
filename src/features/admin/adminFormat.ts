import type { AnalysisStage, AuditEntry, UserSummary } from '@/api/admin';

export const STAGE_LABELS: Record<AnalysisStage, string> = {
  anonymization: 'Anonymization',
  ai_analysis: 'AI analysis',
  strict_rules: 'Strict rules',
  type_detection: 'Type auto-detection',
};

export const PIPELINE_LABELS: Record<string, string> = {
  ocr: 'OCR',
  ...STAGE_LABELS,
  type_detection: 'Type detection',
};

export const STAGE_DESCRIPTIONS: Record<AnalysisStage, string> = {
  anonymization: 'Redacts names, addresses, PESEL, e-mails, phones before AI sees the text',
  ai_analysis: 'Legal analysis with the model chosen by the user',
  strict_rules: 'Formal validation against profiles and user rules',
  type_detection: 'Contract, invoice, lawsuit, patent… detected from the text',
};

export const NOTICE_LABELS: Record<string, string> = {
  type_detection_off: 'Auto-detection off',
  ai_analysis_off: 'AI analysis off',
  strict_rules_off: 'Strict rules off',
  anonymization_enforced: 'Anonymization enforced',
  no_ai_models: 'No AI model available',
};

export const SKIP_REASON_LABELS: Record<string, string> = {
  disabled_by_admin: 'turned off by an administrator',
  disabled_by_user: 'turned off by the user',
  model_disabled: 'model disabled by an administrator',
  not_configured: 'AI not configured',
};

/** Status groups of the analysis tables (mockup labels) and the backend statuses in each. */
export const STATUS_GROUPS: { value: string; label: string; statuses: string[] }[] = [
  { value: 'completed', label: 'Completed', statuses: ['completed'] },
  {
    value: 'running',
    label: 'During analysis',
    statuses: [
      'pending',
      'in_progress',
      'ocr_in_progress',
      'ocr_completed',
      'classifying',
      'validating',
      'cancelling',
    ],
  },
  { value: 'queued', label: 'Waiting for analysis', statuses: ['queued'] },
  { value: 'failed', label: 'Problem with execution', statuses: ['failed', 'ocr_failed'] },
  { value: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
];

export function statusGroup(status: string) {
  return (
    STATUS_GROUPS.find((group) => group.statuses.includes(status)) ?? {
      value: status,
      label: status,
      statuses: [status],
    }
  );
}

export const STATUS_TONE: Record<string, string> = {
  completed: 'text-lime-700',
  running: 'text-sky-700',
  queued: 'text-amber-700',
  failed: 'text-red-700',
  cancelled: 'text-gray-500',
};

export function shortId(id: string) {
  return id.replace(/-/g, '').slice(0, 8);
}

export function displayName(user: Pick<UserSummary, 'name' | 'surname' | 'email'>) {
  const name = [user.name, user.surname].filter((part) => part?.trim()).join(' ');
  return name || user.email;
}

export function initials(user: Pick<UserSummary, 'name' | 'surname' | 'email'>) {
  const parts = [user.name, user.surname].filter((part) => part?.trim()) as string[];
  const letters =
    parts.length >= 2 ? parts[0][0] + parts[1][0] : (parts[0] ?? user.email).slice(0, 2);
  return letters.toUpperCase();
}

function isToday(date: Date) {
  return date.toDateString() === new Date().toDateString();
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string) {
  return `${formatDay(iso).replace(/\//g, '.')} ${formatTime(iso)}`;
}

/** 21:40 for today, 08.12.2026 for other days. */
export function formatWhen(iso: string) {
  return isToday(new Date(iso)) ? formatTime(iso) : formatDay(iso).replace(/\//g, '.');
}

/** "today 21:40" or "08.12.2026". */
export function formatActivity(iso: string | null) {
  if (!iso) return '—';
  const date = new Date(iso);
  return isToday(date) ? `today ${formatTime(iso)}` : formatDay(iso).replace(/\//g, '.');
}

/** Time of a log line with milliseconds, e.g. 21:44:02.418 (date added for older days). */
export function formatLogTime(iso: string) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const millis = String(date.getMilliseconds()).padStart(3, '0');
  return isToday(date) ? `${time}.${millis}` : `${formatDay(iso)} ${time}`;
}

export function formatValue(value: unknown) {
  if (value === null || value === undefined) return '—';
  return typeof value === 'string' ? value : JSON.stringify(value);
}

const ACTION_LABELS: Record<string, string> = {
  enabled: 'Enabled',
  disabled: 'Disabled',
  set_default: 'Set as default',
  updated: 'Updated',
  deleted: 'Deleted',
  created: 'Created',
  blocked: 'Blocked',
  unblocked: 'Unblocked',
  started: 'Analysis started',
  cancelled: 'Cancelled',
};

const ENTITY_LABELS: Record<string, string> = {
  ai_model: 'AI model',
  analysis_stage: 'Analysis stage',
  global_profile: 'Global profile',
  global_rule: 'Global rule',
  user_profile: 'User profile',
  user: 'User',
  document: 'Document',
  analysis: 'Analysis',
};

export function auditTitle(entry: AuditEntry) {
  const entity = ENTITY_LABELS[entry.entity_type] ?? entry.entity_type;
  const label =
    entry.entity_type === 'analysis_stage'
      ? (STAGE_LABELS[entry.entity_label as AnalysisStage] ?? entry.entity_label)
      : entry.entity_label;
  return `${entity}${label ? ` · ${label}` : ''}`;
}

export function auditAction(entry: AuditEntry) {
  return ACTION_LABELS[entry.action] ?? entry.action;
}
