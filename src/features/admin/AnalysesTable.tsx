import { BarChart3, ChevronRight, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import type { AdminAnalysis, AnalysisStage } from '@/api/admin';
import { Button } from '@/components/ui/button';
import { isCompletedStatus, isFinishedStatus, processingUrl } from '@/lib/analysisStatus';

import {
  formatDateTime,
  formatWhen,
  SKIP_REASON_LABELS,
  shortId,
  STAGE_LABELS,
} from './adminFormat';
import { AnalysisStatusText, IssueCounts, outlineButtonCls, tdCls, thCls } from './AdminUi';

function modelLabel(analysis: AdminAnalysis) {
  if (analysis.ai_model) return analysis.ai_model;
  const reason = analysis.stages.ai_analysis?.reason;
  return reason && reason !== 'disabled_by_user' ? 'Skipped' : 'Turned off';
}

function analysisUrl(analysis: AdminAnalysis) {
  return isCompletedStatus(analysis.status)
    ? `/analysis/${analysis.id}`
    : processingUrl([analysis.id]);
}

type Props = {
  analyses: AdminAnalysis[];
  /** Overview: owner column and a short time; user page: full date and actions */
  variant: 'overview' | 'user';
  onDownloadReport?: (analysis: AdminAnalysis) => void;
  onDelete?: (analysis: AdminAnalysis) => void;
  downloadingId?: string | null;
};

export function AnalysesTable({
  analyses,
  variant,
  onDownloadReport,
  onDelete,
  downloadingId,
}: Props) {
  const navigate = useNavigate();
  const overview = variant === 'overview';

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-[#E5E5E5]">
            <th className={thCls}>Document</th>
            {overview && <th className={thCls}>User</th>}
            <th className={thCls}>Status</th>
            <th className={thCls}>Model</th>
            <th className={thCls}>Issues</th>
            <th className={thCls}>{overview ? 'Time' : 'Date'}</th>
            <th className={thCls}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0F0F0]">
          {analyses.map((analysis) => {
            const viewable = analysis.status !== 'cancelled' && analysis.status !== 'cancelling';
            const skipped = Object.entries(analysis.stages)
              .filter(([, stage]) => stage.status === 'skipped')
              .map(
                ([key, stage]) =>
                  `${STAGE_LABELS[key as AnalysisStage] ?? key.replace(/_/g, ' ')}: ${SKIP_REASON_LABELS[stage.reason ?? ''] ?? 'skipped'}`,
              );
            return (
              <tr key={analysis.id} className="hover:bg-gray-50/70">
                <td className={tdCls}>
                  <span className="font-medium text-[#0A0A0A] [overflow-wrap:anywhere]">
                    {analysis.document_filename}
                  </span>{' '}
                  <span className="font-mono text-[11px] text-gray-400">
                    {shortId(analysis.id)}
                  </span>
                  {analysis.custom_profile_name && (
                    <span className="block text-[11px] text-gray-500">
                      Profile · {analysis.custom_profile_name}
                    </span>
                  )}
                </td>
                {overview && (
                  <td className={`${tdCls} max-w-[200px] truncate text-xs text-gray-600`}>
                    <span title={analysis.owner.email}>{analysis.owner.email}</span>
                  </td>
                )}
                <td className={tdCls} title={analysis.error_message ?? undefined}>
                  <AnalysisStatusText status={analysis.status} />
                </td>
                <td
                  className={`${tdCls} font-mono text-xs ${analysis.ai_model ? 'text-gray-900' : 'text-gray-500'}`}
                  title={skipped.length ? `Skipped: ${skipped.join('; ')}` : undefined}
                >
                  {modelLabel(analysis)}
                </td>
                <td className={tdCls}>
                  <IssueCounts
                    counts={analysis.irregularities_count}
                    formalErrors={analysis.formal_error_count}
                    formalWarnings={analysis.formal_warning_count}
                  />
                </td>
                <td className={`${tdCls} whitespace-nowrap text-xs text-gray-600`}>
                  {overview ? formatWhen(analysis.created_at) : formatDateTime(analysis.created_at)}
                </td>
                <td className={`${tdCls} pr-4 text-right sm:pr-5`}>
                  {overview ? (
                    <button
                      type="button"
                      disabled={!viewable}
                      aria-label={`Open ${analysis.document_filename}`}
                      onClick={() => navigate(analysisUrl(analysis))}
                      className="inline-grid size-7 cursor-pointer place-items-center rounded-md border border-[#E5E5E5] bg-white text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight className="size-4" aria-hidden />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        className={outlineButtonCls}
                        disabled={!viewable}
                        onClick={() => navigate(analysisUrl(analysis))}
                      >
                        View
                      </Button>
                      <button
                        type="button"
                        title="Download report (PDF)"
                        aria-label={`Download report of ${analysis.document_filename}`}
                        disabled={
                          !isCompletedStatus(analysis.status) || downloadingId === analysis.id
                        }
                        onClick={() => onDownloadReport?.(analysis)}
                        className="inline-grid size-9 cursor-pointer place-items-center rounded-lg text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <BarChart3 className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        title="Delete analysis"
                        aria-label={`Delete analysis of ${analysis.document_filename}`}
                        disabled={!isFinishedStatus(analysis.status)}
                        onClick={() => onDelete?.(analysis)}
                        className="inline-grid size-9 cursor-pointer place-items-center rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
