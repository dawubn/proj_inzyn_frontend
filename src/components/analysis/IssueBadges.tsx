import type { DashboardAnalysis } from '@/api/documentApi/documentApi';

type Counts = Pick<
  DashboardAnalysis,
  'irregularities_count' | 'formal_error_count' | 'formal_warning_count'
>;

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Every issue of an analysis: formal errors, formal warnings and AI findings by severity. */
export function issueTotals(analysis: Counts) {
  const ai = analysis.irregularities_count ?? {};
  const errors = analysis.formal_error_count ?? 0;
  const warnings = analysis.formal_warning_count ?? 0;
  const aiTotal = (ai.critical ?? 0) + (ai.high ?? 0) + (ai.medium ?? 0);
  return { errors, warnings, aiTotal, total: errors + warnings + aiTotal };
}

const BADGE = 'rounded px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap sm:text-xs';

/** Small counters next to an analysis in the lists; nothing when there are no issues. */
export default function IssueBadges({ analysis }: { analysis: Counts }) {
  const ai = analysis.irregularities_count ?? {};
  const { errors, warnings } = issueTotals(analysis);

  const items = [
    errors > 0 && {
      key: 'errors',
      text: plural(errors, 'error', 'errors'),
      title: `Formal validation: ${plural(errors, 'error', 'errors')}`,
      cls: 'bg-red-100 text-red-800',
    },
    warnings > 0 && {
      key: 'warnings',
      text: plural(warnings, 'warning', 'warnings'),
      title: `Formal validation: ${plural(warnings, 'warning', 'warnings')}`,
      cls: 'bg-amber-100 text-amber-800',
    },
    (ai.critical ?? 0) > 0 && {
      key: 'critical',
      text: `AI ${ai.critical}`,
      title: `AI analysis: ${ai.critical} critical`,
      cls: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    },
    (ai.high ?? 0) > 0 && {
      key: 'high',
      text: `AI ${ai.high}`,
      title: `AI analysis: ${ai.high} high`,
      cls: 'bg-orange-50 text-orange-800 ring-1 ring-orange-200',
    },
    (ai.medium ?? 0) > 0 && {
      key: 'medium',
      text: `AI ${ai.medium}`,
      title: `AI analysis: ${ai.medium} medium`,
      cls: 'bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200',
    },
  ].filter((item) => !!item);

  if (!items.length) return null;

  return (
    <div className="flex shrink-0 flex-wrap justify-end gap-1">
      {items.map((item) => (
        <span
          key={item.key}
          title={item.title}
          aria-label={item.title}
          className={`${BADGE} ${item.cls}`}
        >
          {item.text}
        </span>
      ))}
    </div>
  );
}
