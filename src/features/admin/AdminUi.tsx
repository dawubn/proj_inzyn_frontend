// Small building blocks shared by the admin pages.
import { AlertTriangle, ChevronDown, Search, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { STATUS_TONE, statusGroup } from './adminFormat';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0A0A0A] sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1.5 text-sm text-gray-600">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  meta,
  footer,
  children,
  className,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'min-w-0 overflow-hidden rounded-lg border border-[#E5E5E5] bg-white shadow-sm',
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] bg-[#F9FAFB] px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-[#0A0A0A] sm:text-base">{title}</h2>
        {meta && <div className="text-xs text-gray-500">{meta}</div>}
      </header>
      {children}
      {footer && (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5E5] px-4 py-3 text-xs text-gray-500 sm:px-5">
          {footer}
        </footer>
      )}
    </section>
  );
}

/** Small square with an icon at the start of a list row. */
export function IconBox({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#E5E5E5] bg-[#FAFAFA]">
      <Icon className="size-4 text-gray-600" aria-hidden />
    </div>
  );
}

export function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-white px-4 py-3 shadow-sm ring-1 ring-[#EFEFEF]">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#0A0A0A]">{value}</p>
    </div>
  );
}

type Tone = 'green' | 'amber' | 'red' | 'gray' | 'sky' | 'dark';

const TONES: Record<Tone, string> = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-900',
  red: 'border-red-200 bg-red-50 text-red-800',
  gray: 'border-gray-200 bg-white text-gray-700',
  sky: 'border-sky-200 bg-sky-50 text-sky-800',
  dark: 'border-[#171717] bg-[#171717] text-white',
};

export function Pill({ tone = 'gray', children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-[#171717]' : 'bg-gray-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

const ISSUE_TONES: [string, string][] = [
  ['critical', 'bg-red-100 text-red-700'],
  ['high', 'bg-orange-100 text-orange-700'],
  ['medium', 'bg-yellow-100 text-yellow-800'],
];

/** Formal errors and warnings, then AI issues by severity, as small coloured counters. */
export function IssueCounts({
  counts,
  formalErrors,
  formalWarnings,
}: {
  counts: Record<string, number>;
  formalErrors?: number | null;
  formalWarnings?: number | null;
}) {
  const badges = [
    {
      key: 'errors',
      value: formalErrors ?? 0,
      title: 'formal errors',
      tone: 'bg-red-100 text-red-700',
      prefix: 'E',
    },
    {
      key: 'warnings',
      value: formalWarnings ?? 0,
      title: 'formal warnings',
      tone: 'bg-amber-100 text-amber-800',
      prefix: 'W',
    },
    ...ISSUE_TONES.map(([key, tone]) => ({
      key,
      value: counts[key] ?? 0,
      title: `${key} AI issues`,
      tone: `${tone} ring-1 ring-inset ring-current/20`,
      prefix: 'AI',
    })),
  ].filter((badge) => badge.value > 0);

  if (!badges.length) return <span className="text-gray-400">—</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {badges.map((badge) => (
        <span
          key={badge.key}
          title={`${badge.value} ${badge.title}`}
          className={`inline-grid h-4 min-w-4 place-items-center whitespace-nowrap rounded px-1 text-[10px] font-semibold ${badge.tone}`}
        >
          {badge.prefix} {badge.value}
        </span>
      ))}
    </span>
  );
}

export function AnalysisStatusText({ status }: { status: string }) {
  const group = statusGroup(status);
  return (
    <span className={`text-xs font-semibold ${STATUS_TONE[group.value] ?? 'text-gray-600'}`}>
      {group.label}
    </span>
  );
}

const fieldCls =
  'flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-[#0A0A0A] focus-within:border-gray-400';

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <label className={cn(fieldCls, 'min-w-0 flex-1', className)}>
      <Search className="size-4 shrink-0 text-gray-500" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full min-w-0 bg-transparent placeholder:text-gray-500 focus:outline-none"
      />
    </label>
  );
}

export function FilterSelect<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
  disabled,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cn(fieldCls, 'relative pr-8', disabled && 'opacity-50', className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as T)}
        className="w-full min-w-0 cursor-pointer appearance-none bg-transparent focus:outline-none disabled:cursor-not-allowed"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 size-4 text-gray-500"
        aria-hidden
      />
    </label>
  );
}

export function Pagination({
  page,
  pages,
  total,
  pageSize,
  onPage,
}: {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
}) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return (
    <>
      <span>
        Rows {first}–{last} of {total}
      </span>
      <span className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="h-8 cursor-pointer rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-gray-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="h-8 cursor-pointer rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-gray-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          Next
        </button>
      </span>
    </>
  );
}

export function WarningNote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'flex gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900',
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {children}
    </p>
  );
}

export function TableMessage({ children }: { children: React.ReactNode }) {
  return <p className="px-4 py-6 text-center text-sm text-gray-500 sm:px-5">{children}</p>;
}

export const outlineButtonCls =
  'h-9 gap-2 border-[#E5E5E5] bg-white px-3 text-gray-900 hover:bg-gray-100';

export const darkButtonCls = 'h-9 gap-2 bg-[#171717] px-3 text-white hover:bg-[#2A2A2A]';

export const thCls =
  'px-3 py-2.5 text-left text-xs font-medium text-gray-500 first:pl-4 sm:first:pl-5';
export const tdCls = 'px-3 py-3 align-middle first:pl-4 sm:first:pl-5';
