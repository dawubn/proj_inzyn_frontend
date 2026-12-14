import type { LogEntry } from '@/api/admin';

export const LEVEL_TONE: Record<string, string> = {
  debug: 'text-gray-500',
  info: 'text-lime-700',
  warning: 'text-amber-700',
  error: 'text-red-700',
  critical: 'text-red-700',
};

export function levelLabel(level: string) {
  return level === 'warning' ? 'WARN' : level.toUpperCase();
}

export function fieldsText(fields: LogEntry['fields']) {
  return Object.entries(fields)
    .map(([key, value]) => `${key}=${typeof value === 'string' ? value : JSON.stringify(value)}`)
    .join(' ');
}

export function logLineText(entry: LogEntry) {
  return [
    entry.timestamp,
    levelLabel(entry.level),
    entry.source,
    entry.message,
    fieldsText(entry.fields),
  ]
    .filter(Boolean)
    .join(' ');
}
