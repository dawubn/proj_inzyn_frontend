import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Eye, History, ListChecks, Lock, Pencil, Trash2, Unlock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import {
  ADMIN_QUERY,
  adminKeys,
  deletePrivateProfile,
  getUser,
  listAnalyses,
  listUserProfiles,
  setPrivateProfileBlocked,
  updateUser,
  type AdminAnalysis,
  type AdminPrivateProfile,
  type UserRole,
} from '@/api/admin';
import { PRIVATE_PROFILES_QUERY } from '@/api/validationProfiles';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { DeleteAnalysisDialog } from '@/features/analysis/DeleteAnalysisDialog';
import { AnalysesTable } from '@/features/admin/AnalysesTable';
import { ChangeHistorySheet } from '@/features/admin/ChangeHistorySheet';
import { ConfirmDialog } from '@/features/admin/ConfirmDialog';
import { PrivateProfileSheet } from '@/features/admin/PrivateProfileSheet';
import {
  ErrorNote,
  FilterSelect,
  Pagination,
  Panel,
  Pill,
  StatCard,
  TableMessage,
  Toggle,
  WarningNote,
  outlineButtonCls,
} from '@/features/admin/AdminUi';
import { UserAvatar, UserRolePill, UserStatusPill } from '@/features/admin/UserBadges';
import { displayName, formatActivity, formatDay } from '@/features/admin/adminFormat';
import { useDownloadReport } from '@/hooks/analysis/useDownloadReport';
import { useMe } from '@/hooks/auth/useMe';
import { adminUserProfileEditUrl } from '@/lib/adminRoutes';

const PAGE_SIZE = 10;

function dotted(iso: string) {
  return formatDay(iso).replace(/\//g, '.');
}

export default function AdminUserDetails() {
  const { userId = '' } = useParams();
  const { data: me } = useMe();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [accountOpen, setAccountOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [analysisToDelete, setAnalysisToDelete] = useState<AdminAnalysis | null>(null);
  const [profileToDelete, setProfileToDelete] = useState<AdminPrivateProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const user = useQuery({ queryKey: adminKeys.user(userId), queryFn: () => getUser(userId) });
  const filters = { owner_id: userId, page, page_size: PAGE_SIZE };
  const analyses = useQuery({
    queryKey: adminKeys.analyses(filters),
    queryFn: () => listAnalyses(filters),
    placeholderData: keepPreviousData,
  });
  const profiles = useQuery({
    queryKey: adminKeys.userProfiles(userId),
    queryFn: () => listUserProfiles(userId),
  });
  const report = useDownloadReport();

  async function refresh() {
    setError(null);
    await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY });
  }

  const account = useMutation({
    mutationFn: (changes: { is_active?: boolean; role?: UserRole }) => updateUser(userId, changes),
    onSuccess: refresh,
    onError: (err) => setError(err.message),
  });
  const block = useMutation({
    mutationFn: (item: AdminPrivateProfile) =>
      setPrivateProfileBlocked(item.id, !item.blocked_by_admin),
    onSuccess: refresh,
    onError: (err) => setError(err.message),
  });
  const removeProfile = useMutation({
    mutationFn: (item: AdminPrivateProfile) => deletePrivateProfile(item.id),
    onSuccess: async () => {
      setProfileToDelete(null);
      await refresh();
      await queryClient.invalidateQueries({ queryKey: PRIVATE_PROFILES_QUERY });
    },
  });

  if (user.error) return <ErrorNote>{user.error.message}</ErrorNote>;
  if (!user.data) return <TableMessage>Loading user…</TableMessage>;

  const data = user.data;
  const isMe = me?.id === data.id;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar user={data} size="lg" />
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight text-[#0A0A0A] sm:text-3xl">
              {displayName(data)}
              <UserStatusPill status={data.status} />
              <UserRolePill role={data.role} />
            </h1>
            <p className="mt-1 text-sm text-gray-600 [overflow-wrap:anywhere]">
              {data.email} · joined {dotted(data.created_at)} · last active{' '}
              {formatActivity(data.last_active_at)}
            </p>
          </div>
        </div>
        <Button variant="outline" className={outlineButtonCls} onClick={() => setAccountOpen(true)}>
          <Lock aria-hidden /> Sign-in & security
        </Button>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}
      {report.error && <ErrorNote>{report.error.message}</ErrorNote>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Documents" value={data.documents_count} />
        <StatCard label="Analyses" value={data.analyses_count} />
        <StatCard label="Irregularities detected" value={data.irregularities_count} />
        <StatCard label="Analysis profiles" value={data.profiles_count} />
      </div>

      <Panel
        title="Analysis history"
        meta={`${data.analyses_count} analyses · newest first`}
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
            onDelete={setAnalysisToDelete}
          />
        )}
      </Panel>

      <Panel
        title="Analysis profiles"
        meta={`owned by ${data.email} · ${profiles.data?.length ?? 0} profiles`}
        footer={
          <span className="flex items-center gap-1.5">
            Edits, blocks and deletions made here are logged with your admin account and shown in
            the user&apos;s change history.
          </span>
        }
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
                      {item.critical_rule_count > 0 && ` · ${item.critical_rule_count} critical`}
                      {' · '}used in {item.usage_count} analyses
                      {item.updated_at && ` · edited ${dotted(item.updated_at)}`}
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
                    <Link to={adminUserProfileEditUrl(data.id, item.id)}>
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
                      removeProfile.reset();
                      setProfileToDelete(item);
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

      <Sheet open={accountOpen} onOpenChange={setAccountOpen}>
        <SheetContent className="w-full gap-0 bg-white p-0 sm:max-w-md">
          <SheetHeader className="border-b border-[#E5E5E5] px-5 py-4">
            <SheetTitle>Sign-in & security</SheetTitle>
            <SheetDescription>{data.email}</SheetDescription>
          </SheetHeader>
          <div className="space-y-5 px-5 py-4 text-sm">
            {isMe && (
              <WarningNote>
                This is your own account. You cannot deactivate it or remove your admin role.
              </WarningNote>
            )}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-gray-900">Account active</p>
                <p className="text-xs text-gray-600">
                  An inactive account cannot sign in. Its data stays as it is.
                </p>
              </div>
              <Toggle
                checked={data.is_active}
                label={data.is_active ? 'Deactivate account' : 'Activate account'}
                disabled={account.isPending || isMe}
                onChange={(isActive) => account.mutate({ is_active: isActive })}
              />
            </div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-gray-900">Role</p>
                <p className="text-xs text-gray-600">Administrators can open this panel.</p>
              </div>
              <FilterSelect
                label="Role"
                value={data.role}
                onChange={(role) => account.mutate({ role })}
                options={[
                  { value: 'user', label: 'User' },
                  { value: 'admin', label: 'Admin' },
                ]}
                disabled={account.isPending || isMe}
                className="w-32"
              />
            </div>
            <div className="space-y-1 border-t border-[#E5E5E5] pt-4 text-xs text-gray-600">
              <p>E-mail {data.is_verified ? 'verified' : 'not verified yet'}</p>
              <p>
                Last sign-in:{' '}
                {data.last_login_at ? formatActivity(data.last_login_at) : 'not recorded yet'}
              </p>
              <p>Failed analyses: {data.failed_analyses_count}</p>
            </div>
            {account.error && <p className="text-sm text-red-700">{account.error.message}</p>}
            <Button
              variant="outline"
              className={`${outlineButtonCls} w-full`}
              onClick={() => {
                setAccountOpen(false);
                setHistoryOpen(true);
              }}
            >
              <History aria-hidden /> Change history
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <ChangeHistorySheet open={historyOpen} onOpenChange={setHistoryOpen} userId={data.id} />
      <PrivateProfileSheet profileId={previewId} onClose={() => setPreviewId(null)} />
      <DeleteAnalysisDialog
        analysis={
          analysisToDelete
            ? { id: analysisToDelete.id, name: analysisToDelete.document_filename }
            : null
        }
        onClose={() => setAnalysisToDelete(null)}
        onDeleted={() => void refresh()}
      />
      <ConfirmDialog
        open={profileToDelete !== null}
        title={`Delete ${profileToDelete?.name ?? 'profile'}?`}
        description={
          <p>
            The profile and its rules are deleted for {data.email}. Analyses already made with it
            keep their results.
          </p>
        }
        confirmLabel="Delete profile"
        danger
        busy={removeProfile.isPending}
        error={removeProfile.error?.message}
        onClose={() => setProfileToDelete(null)}
        onConfirm={() => profileToDelete && removeProfile.mutate(profileToDelete)}
      />
    </div>
  );
}
