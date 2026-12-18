import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import { ADMIN_QUERY, adminKeys, listAnalyses, type AdminAnalysis } from '@/api/admin';
import { DeleteAnalysisDialog } from '@/features/analysis/DeleteAnalysisDialog';
import { AdminUserHeader } from '@/features/admin/AdminUserHeader';
import { AnalysesTable } from '@/features/admin/AnalysesTable';
import { ErrorNote, Pagination, Panel, TableMessage } from '@/features/admin/AdminUi';
import { useDownloadReport } from '@/hooks/analysis/useDownloadReport';

const PAGE_SIZE = 10;

export default function AdminUserAnalyses() {
  const { userId = '' } = useParams();
  const queryClient = useQueryClient();
  // The page goes back to 1 when another user is opened on the same route
  const [paging, setPaging] = useState({ userId, page: 1 });
  const page = paging.userId === userId ? paging.page : 1;
  const setPage = (next: number) => setPaging({ userId, page: next });
  const [toDelete, setToDelete] = useState<AdminAnalysis | null>(null);
  const report = useDownloadReport();

  const filters = { owner_id: userId, page, page_size: PAGE_SIZE };
  const analyses = useQuery({
    queryKey: adminKeys.analyses(filters),
    queryFn: () => listAnalyses(filters),
    placeholderData: keepPreviousData,
  });

  return (
    <AdminUserHeader userId={userId}>
      {(user) => (
        <>
          {report.error && <ErrorNote>{report.error.message}</ErrorNote>}
          <Panel
            title="Analysis history"
            meta={`${user.analyses_count} analyses · newest first`}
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
              <TableMessage>This user has no analyses yet.</TableMessage>
            ) : (
              <AnalysesTable
                analyses={analyses.data.items}
                variant="user"
                downloadingId={report.isPending ? (report.variables ?? null) : null}
                onDownloadReport={(analysis) => report.mutate(analysis.id)}
                onDelete={setToDelete}
              />
            )}
          </Panel>
          <DeleteAnalysisDialog
            analysis={toDelete ? { id: toDelete.id, name: toDelete.document_filename } : null}
            onClose={() => setToDelete(null)}
            onDeleted={() => void queryClient.invalidateQueries({ queryKey: ADMIN_QUERY })}
          />
        </>
      )}
    </AdminUserHeader>
  );
}
