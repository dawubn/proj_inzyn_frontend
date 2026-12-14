import { useState } from 'react';
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { Download, Lock, RefreshCw, SquareTerminal } from 'lucide-react';

import {
  adminKeys,
  downloadLogs,
  listLogSources,
  readLogs,
  type LogEntry,
  type LogFilters,
} from '@/api/admin';
import { Button } from '@/components/ui/button';
import {
  ErrorNote,
  FilterSelect,
  PageHeader,
  Panel,
  SearchInput,
  TableMessage,
  darkButtonCls,
  outlineButtonCls,
  tdCls,
  thCls,
} from '@/features/admin/AdminUi';
import { formatLogTime } from '@/features/admin/adminFormat';
import { LEVEL_TONE, fieldsText, levelLabel, logLineText } from '@/features/admin/logFormat';
import { useDebounced } from '@/hooks/useDebounced';

const PAGE_LINES = 200;

const RANGES = [
  { value: '15', label: 'Last 15 min' },
  { value: '60', label: 'Last 60 min' },
  { value: '1440', label: 'Last 24 hours' },
  { value: '10080', label: 'Last 7 days' },
];

const LEVELS = [
  { value: '', label: 'All levels' },
  { value: 'debug', label: 'Debug' },
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
];

function CopyButton({ entry }: { entry: LogEntry }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(logLineText(entry)).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className="cursor-pointer text-[11px] text-gray-400 hover:text-gray-900"
    >
      {copied ? 'copied' : 'copy'}
    </button>
  );
}

export default function AdminLogs() {
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [source, setSource] = useState('');
  const [range, setRange] = useState('60');
  const [live, setLive] = useState(false);
  const query = useDebounced(search.trim());

  const filters: LogFilters = {
    q: query || undefined,
    level: level || undefined,
    source: source || undefined,
    since_minutes: Number(range),
    limit: PAGE_LINES,
  };

  const logs = useInfiniteQuery({
    queryKey: adminKeys.logs(filters),
    queryFn: ({ pageParam }) => readLogs({ ...filters, before: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.next_before ?? undefined,
    refetchInterval: live ? 5_000 : false,
  });
  const sources = useQuery({ queryKey: adminKeys.logSources, queryFn: listLogSources });
  const download = useMutation({ mutationFn: () => downloadLogs(filters) });

  const entries = logs.data?.pages.flatMap((page) => page.items) ?? [];
  const linesToday = logs.data?.pages[0]?.lines_today ?? 0;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Logs"
        description="Raw application log of the API and the workers. Read-only, newest first, 7-day retention."
        actions={
          <>
            <Button
              variant="outline"
              className={outlineButtonCls}
              disabled={download.isPending}
              onClick={() => download.mutate()}
            >
              <Download aria-hidden /> {download.isPending ? 'Preparing…' : 'Download .log'}
            </Button>
            <Button className={darkButtonCls} onClick={() => void logs.refetch()}>
              <RefreshCw className={logs.isFetching ? 'animate-spin' : ''} aria-hidden /> Refresh
            </Button>
          </>
        }
      />

      {download.error && <ErrorNote>{download.error.message}</ErrorNote>}

      <div className="flex flex-col gap-2 lg:flex-row">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Filter messages, IDs, users…"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
          <FilterSelect
            label="Level"
            value={level}
            onChange={setLevel}
            options={LEVELS}
            className="lg:w-36"
          />
          <FilterSelect
            label="Source"
            value={source}
            onChange={setSource}
            options={[
              { value: '', label: 'All sources' },
              ...(sources.data ?? []).map((item) => ({ value: item, label: item })),
            ]}
            className="lg:w-48"
          />
          <FilterSelect
            label="Time range"
            value={range}
            onChange={setRange}
            options={RANGES}
            className="lg:w-40"
          />
          <Button
            variant="outline"
            aria-pressed={live}
            className={`${outlineButtonCls} h-10 ${live ? 'border-[#171717] bg-[#171717] text-white hover:bg-[#2A2A2A] hover:text-white' : ''}`}
            onClick={() => setLive((value) => !value)}
          >
            <SquareTerminal aria-hidden /> Live tail
          </Button>
        </div>
      </div>

      <Panel
        title="log stream"
        meta={`${entries.length} lines · ${live ? 'live, every 5 s' : 'paused'}`}
        footer={
          <>
            <span>
              Showing {entries.length} lines · {linesToday} lines today
            </span>
            {logs.hasNextPage && (
              <button
                type="button"
                disabled={logs.isFetchingNextPage}
                onClick={() => void logs.fetchNextPage()}
                className="cursor-pointer text-sm text-gray-900 hover:underline disabled:opacity-50"
              >
                {logs.isFetchingNextPage ? 'Loading…' : 'Load older'}
              </button>
            )}
          </>
        }
      >
        {logs.error ? (
          <TableMessage>Could not read the log: {logs.error.message}</TableMessage>
        ) : !logs.data ? (
          <TableMessage>Loading log…</TableMessage>
        ) : entries.length === 0 ? (
          <TableMessage>No lines match the filters in this time range.</TableMessage>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse font-mono text-xs">
              <thead className="font-sans">
                <tr className="border-b border-[#E5E5E5]">
                  <th className={`${thCls} w-32`}>Time</th>
                  <th className={`${thCls} w-20`}>Level</th>
                  <th className={`${thCls} w-48`}>Source</th>
                  <th className={thCls}>Message</th>
                  <th className={`${thCls} w-14`}>
                    <span className="sr-only">Copy</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {entries.map((entry, index) => {
                  const failed = entry.level === 'error' || entry.level === 'critical';
                  return (
                    <tr
                      key={`${entry.timestamp}-${index}`}
                      className={failed ? 'bg-red-50/70' : undefined}
                    >
                      <td className={`${tdCls} whitespace-nowrap text-gray-400`}>
                        {formatLogTime(entry.timestamp)}
                      </td>
                      <td
                        className={`${tdCls} font-semibold ${LEVEL_TONE[entry.level] ?? 'text-gray-600'}`}
                      >
                        {levelLabel(entry.level)}
                      </td>
                      <td className={`${tdCls} text-gray-600`} title={entry.service}>
                        {entry.source}
                      </td>
                      <td className={`${tdCls} [overflow-wrap:anywhere]`}>
                        <span className="font-sans text-gray-900">{entry.message}</span>{' '}
                        <span className="text-gray-500">{fieldsText(entry.fields)}</span>
                      </td>
                      <td className={`${tdCls} pr-4 text-right sm:pr-5`}>
                        <CopyButton entry={entry} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="flex items-center gap-1.5 text-xs text-gray-500">
        <Lock className="size-3" aria-hidden /> E-mail addresses and document names are partially
        masked in logs. Full values are available only in the related analysis.
      </p>
    </div>
  );
}
