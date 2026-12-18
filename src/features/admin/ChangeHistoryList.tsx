import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminKeys, listAudit } from '@/api/admin';

import { auditAction, auditTitle, formatDateTime, formatValue } from './adminFormat';
import { Pagination, TableMessage } from './AdminUi';

const PAGE_SIZE = 10;

/** Changes made in the admin panel, newest first. */
export function ChangeHistoryList({ userId }: { userId?: string }) {
  const [page, setPage] = useState(1);
  const filters = { page, page_size: PAGE_SIZE, user_id: userId };
  const audit = useQuery({
    queryKey: adminKeys.audit(filters),
    queryFn: () => listAudit(filters),
    placeholderData: keepPreviousData,
  });

  if (audit.error)
    return <TableMessage>Could not load history: {audit.error.message}</TableMessage>;
  if (!audit.data) return <TableMessage>Loading history…</TableMessage>;
  if (audit.data.items.length === 0) return <TableMessage>No changes recorded yet.</TableMessage>;

  return (
    <>
      <ol className="divide-y divide-[#F0F0F0]">
        {audit.data.items.map((entry) => (
          <li
            key={entry.id}
            className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-start sm:gap-4 sm:px-5"
          >
            <span className="w-36 shrink-0 text-xs text-gray-500">
              {formatDateTime(entry.created_at)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium text-gray-900">{auditTitle(entry)}</span>
              <span className="text-gray-600">
                {' '}
                · {auditAction(entry)} by {entry.actor_email}
              </span>
              {entry.setting_key && (
                <span className="mt-0.5 block font-mono text-[11px] text-gray-500 [overflow-wrap:anywhere]">
                  {entry.setting_key}: {formatValue(entry.old_value)} →{' '}
                  {formatValue(entry.new_value)}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5E5] px-4 py-3 text-xs text-gray-500 sm:px-5">
        <Pagination
          page={audit.data.page}
          pages={audit.data.pages}
          total={audit.data.total}
          pageSize={PAGE_SIZE}
          onPage={setPage}
        />
      </div>
    </>
  );
}
