import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { RefreshCw, Settings, SquareTerminal } from 'lucide-react';
import { Link } from 'react-router-dom';

import {
  adminKeys,
  getOverview,
  getSettings,
  listAnalyses,
  listUsers,
  type AnalysisFilters,
} from '@/api/admin';
import { ANALYSIS_OPTIONS_QUERY, fetchAnalysisOptions } from '@/api/documents-wrapper';
import { Button } from '@/components/ui/button';
import { AnalysesTable } from '@/features/admin/AnalysesTable';
import {
  ErrorNote,
  FilterSelect,
  PageHeader,
  Pagination,
  Panel,
  Pill,
  SearchInput,
  StatCard,
  TableMessage,
  outlineButtonCls,
} from '@/features/admin/AdminUi';
import { CollapsibleSection } from '@/features/admin/CollapsibleSection';
import { LogViewer } from '@/features/admin/LogViewer';
import { STAGE_LABELS, STATUS_GROUPS, formatTime, mergeModels } from '@/features/admin/adminFormat';
import { useDebounced } from '@/hooks/useDebounced';
import { ADMIN_SETTINGS_ROUTE } from '@/lib/adminRoutes';

const REFRESH_MS = 30_000;
const PAGE_SIZE = 10;

const RANGES = [
  { value: '1', label: 'Last hour' },
  { value: '24', label: '24 hours' },
  { value: '168', label: '7 days' },
  { value: '720', label: '30 days' },
  { value: '', label: 'Any time' },
];

export default function AdminOverview() {
  const [search, setSearch] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [status, setStatus] = useState('');
  const [model, setModel] = useState('');
  // Every analysis by default, older ones included
  const [range, setRange] = useState('');
  const [page, setPage] = useState(1);
  const query = useDebounced(search.trim());

  const filters: AnalysisFilters = {
    page,
    page_size: PAGE_SIZE,
    q: query || undefined,
    owner_id: ownerId || undefined,
    status: STATUS_GROUPS.find((group) => group.value === status)?.statuses,
    model: model || undefined,
    since_hours: range ? Number(range) : undefined,
  };

  const overview = useQuery({
    queryKey: adminKeys.overview,
    queryFn: getOverview,
    refetchInterval: REFRESH_MS,
  });
  const analyses = useQuery({
    queryKey: adminKeys.analyses(filters),
    queryFn: () => listAnalyses(filters),
    refetchInterval: REFRESH_MS,
    placeholderData: keepPreviousData,
  });
  const settings = useQuery({ queryKey: adminKeys.settings, queryFn: getSettings });
  const analysisOptions = useQuery({
    queryKey: ANALYSIS_OPTIONS_QUERY,
    queryFn: fetchAnalysisOptions,
  });
  const users = useQuery({
    queryKey: adminKeys.users({ page_size: 100, sort: 'email' }),
    queryFn: () => listUsers({ page_size: 100, sort: 'email' }),
    staleTime: 5 * 60_000,
  });

  const userOptions = useMemo(
    () => [
      { value: '', label: 'All users' },
      ...(users.data?.items ?? []).map((user) => ({ value: user.id, label: user.email })),
    ],
    [users.data],
  );
  const modelOptions = useMemo(
    () => [
      { value: '', label: 'All models' },
      // Same list as in the global settings, not only the models the admin endpoint knows
      ...mergeModels(
        settings.data?.models ?? [],
        analysisOptions.data?.ai_models ?? [],
        settings.data?.default_model ?? null,
      ).map((item) => ({ value: item.name, label: item.name })),
      { value: 'none', label: 'Without AI' },
    ],
    [settings.data, analysisOptions.data],
  );

  function filterChanged<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  const refreshing = overview.isFetching || analyses.isFetching;
  const counts = overview.data?.counts;
  const updatedAt = analyses.dataUpdatedAt ? new Date(analyses.dataUpdatedAt).toISOString() : null;

  function refresh() {
    void overview.refetch();
    void analyses.refetch();
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Overview"
        actions={
          <>
            {updatedAt && (
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="size-1.5 rounded-full bg-lime-600" aria-hidden />
                Live · {formatTime(updatedAt)}
              </span>
            )}
            <Button variant="outline" className={outlineButtonCls} onClick={refresh}>
              <RefreshCw className={refreshing ? 'animate-spin' : ''} aria-hidden /> Refresh
            </Button>
          </>
        }
      />

      <Panel title="Global settings" meta="applies to everyone">
        <div className="flex flex-col gap-4 px-4 py-3 text-sm sm:px-5 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-wrap gap-x-5 gap-y-2">
            {(overview.data?.stages ?? []).map((stage) => (
              <span key={stage.stage} className="flex items-center gap-2">
                {STAGE_LABELS[stage.stage]}
                <Pill tone={stage.enabled ? 'green' : 'gray'}>{stage.enabled ? 'on' : 'off'}</Pill>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-gray-600">
            <span>
              AI models{' '}
              <span className="text-gray-900">
                {counts ? `${counts.models_enabled} of ${counts.models_total} enabled` : '—'}
              </span>
            </span>
            <span>
              Global profiles{' '}
              <span className="text-gray-900">
                {counts
                  ? `${counts.global_profiles_enabled} of ${counts.global_profiles_total} enabled`
                  : '—'}
              </span>
            </span>
          </div>
          <Button asChild variant="outline" className={outlineButtonCls}>
            <Link to={ADMIN_SETTINGS_ROUTE}>
              <Settings aria-hidden /> Manage
            </Link>
          </Button>
        </div>
      </Panel>

      {overview.error && <ErrorNote>{overview.error.message}</ErrorNote>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Analyses (24 h)" value={counts?.analyses_24h ?? '—'} />
        <StatCard label="Failed (24 h)" value={counts?.failed_24h ?? '—'} />
        <StatCard label="Users" value={counts?.users ?? '—'} />
        <StatCard
          label="Active models"
          value={counts ? `${counts.models_enabled} / ${counts.models_total}` : '—'}
        />
      </div>

      <div className="flex flex-col gap-2 xl:flex-row">
        <SearchInput
          value={search}
          onChange={filterChanged(setSearch)}
          placeholder="Search file name, analysis ID or e-mail…"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex">
          <FilterSelect
            label="User"
            value={ownerId}
            onChange={filterChanged(setOwnerId)}
            options={userOptions}
            className="xl:w-44"
          />
          <FilterSelect
            label="Status"
            value={status}
            onChange={filterChanged(setStatus)}
            options={[
              { value: '', label: 'All statuses' },
              ...STATUS_GROUPS.map(({ value, label }) => ({ value, label })),
            ]}
            className="xl:w-44"
          />
          <FilterSelect
            label="Model"
            value={model}
            onChange={filterChanged(setModel)}
            options={modelOptions}
            className="xl:w-40"
          />
          <FilterSelect
            label="Time range"
            value={range}
            onChange={filterChanged(setRange)}
            options={RANGES}
            className="xl:w-36"
          />
        </div>
      </div>

      <Panel
        title="Analyses"
        meta="newest first · every user"
        footer={
          analyses.data && analyses.data.total > 0 ? (
            <Pagination
              page={analyses.data.page}
              pages={analyses.data.pages}
              total={analyses.data.total}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          ) : undefined
        }
      >
        {analyses.error ? (
          <TableMessage>Could not load analyses: {analyses.error.message}</TableMessage>
        ) : !analyses.data ? (
          <TableMessage>Loading analyses…</TableMessage>
        ) : analyses.data.items.length === 0 ? (
          <TableMessage>No analyses match the filters.</TableMessage>
        ) : (
          <AnalysesTable analyses={analyses.data.items} variant="overview" />
        )}
      </Panel>

      <CollapsibleSection
        title="Logs"
        icon={SquareTerminal}
        meta={`${overview.data?.log_lines_today ?? 0} lines today`}
      >
        <LogViewer />
      </CollapsibleSection>
    </div>
  );
}
