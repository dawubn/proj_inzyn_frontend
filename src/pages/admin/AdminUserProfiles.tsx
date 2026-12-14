import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Eye, ListChecks, Pencil, Trash2, Unlock } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';

import {
  ADMIN_QUERY,
  adminKeys,
  deletePrivateProfile,
  listUserProfiles,
  setPrivateProfileBlocked,
  type AdminPrivateProfile,
} from '@/api/admin';
import { PRIVATE_PROFILES_QUERY } from '@/api/validationProfiles';
import { Button } from '@/components/ui/button';
import { AdminUserHeader } from '@/features/admin/AdminUserHeader';
import { ConfirmDialog } from '@/features/admin/ConfirmDialog';
import { PrivateProfileSheet } from '@/features/admin/PrivateProfileSheet';
import { ErrorNote, Panel, Pill, TableMessage, outlineButtonCls } from '@/features/admin/AdminUi';
import { formatDay } from '@/features/admin/adminFormat';
import { adminUserProfileEditUrl } from '@/lib/adminRoutes';

export default function AdminUserProfiles() {
  const { userId = '' } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<AdminPrivateProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const notice = (location.state as { notice?: string } | null)?.notice;

  const profiles = useQuery({
    queryKey: adminKeys.userProfiles(userId),
    queryFn: () => listUserProfiles(userId),
  });

  async function refresh() {
    setError(null);
    await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY });
  }

  const block = useMutation({
    mutationFn: (item: AdminPrivateProfile) =>
      setPrivateProfileBlocked(item.id, !item.blocked_by_admin),
    onSuccess: refresh,
    onError: (err) => setError(err.message),
  });
  const remove = useMutation({
    mutationFn: (item: AdminPrivateProfile) => deletePrivateProfile(item.id),
    onSuccess: async () => {
      setToDelete(null);
      await refresh();
      await queryClient.invalidateQueries({ queryKey: PRIVATE_PROFILES_QUERY });
    },
  });

  return (
    <AdminUserHeader userId={userId}>
      {(user) => (
        <>
          {notice && (
            <p
              role="status"
              className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
            >
              {notice}
            </p>
          )}
          {error && <ErrorNote>{error}</ErrorNote>}
          <Panel
            title="Analysis profiles"
            meta={`owned by ${user.email} · ${profiles.data?.length ?? 0} profiles`}
            footer="Edits, blocks and deletions made here are recorded and the user gets a notification."
          >
            {profiles.error ? (
              <TableMessage>Could not load profiles: {profiles.error.message}</TableMessage>
            ) : !profiles.data ? (
              <TableMessage>Loading profiles…</TableMessage>
            ) : profiles.data.length === 0 ? (
              <TableMessage>This user has no custom profiles.</TableMessage>
            ) : (
              <ul className="divide-y divide-[#F0F0F0]">
                {profiles.data.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#E5E5E5] bg-[#FAFAFA]">
                        <ListChecks className="size-4 text-gray-600" aria-hidden />
                      </div>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-1.5 font-medium text-gray-900">
                          <span className="[overflow-wrap:anywhere]">{item.name}</span>
                          {item.blocked_by_admin && <Pill tone="red">Blocked</Pill>}
                        </p>
                        <p className="text-xs text-gray-600">
                          {item.rule_count} rules
                          {item.critical_rule_count > 0 &&
                            ` · ${item.critical_rule_count} critical`}
                          {' · '}used in {item.usage_count} analyses
                          {item.updated_at &&
                            ` · edited ${formatDay(item.updated_at).replace(/\//g, '.')}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        className={outlineButtonCls}
                        onClick={() => setPreviewId(item.id)}
                      >
                        <Eye aria-hidden /> Preview
                      </Button>
                      <Button asChild variant="outline" className={outlineButtonCls}>
                        <Link to={adminUserProfileEditUrl(user.id, item.id)}>
                          <Pencil aria-hidden /> Edit
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        className={outlineButtonCls}
                        disabled={block.isPending}
                        onClick={() => block.mutate(item)}
                        title={
                          item.blocked_by_admin
                            ? 'Let the user start analyses with this profile again'
                            : 'The user keeps the profile but cannot start analyses with it'
                        }
                      >
                        {item.blocked_by_admin ? <Unlock aria-hidden /> : <Ban aria-hidden />}
                        {item.blocked_by_admin ? 'Unblock' : 'Block'}
                      </Button>
                      <Button
                        variant="ghost"
                        className="h-9 gap-2 text-gray-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => {
                          remove.reset();
                          setToDelete(item);
                        }}
                      >
                        <Trash2 aria-hidden /> Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <PrivateProfileSheet profileId={previewId} onClose={() => setPreviewId(null)} />
          <ConfirmDialog
            open={toDelete !== null}
            title={`Delete ${toDelete?.name ?? 'profile'}?`}
            description={
              <p>
                The profile and its rules are deleted for {user.email}. Analyses already made with
                it keep their results.
              </p>
            }
            confirmLabel="Delete profile"
            danger
            busy={remove.isPending}
            error={remove.error?.message}
            onClose={() => setToDelete(null)}
            onConfirm={() => toDelete && remove.mutate(toDelete)}
          />
        </>
      )}
    </AdminUserHeader>
  );
}
