import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { ChevronDown, Download, History, ListChecks } from 'lucide-react';
import { Link } from 'react-router-dom';

import {
  adminKeys,
  exportUsers,
  listUsers,
  type UserFilters,
  type UserRole,
  type UserSort,
} from '@/api/admin';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  ErrorNote,
  FilterSelect,
  PageHeader,
  Pagination,
  Panel,
  SearchInput,
  TableMessage,
  outlineButtonCls,
  tdCls,
  thCls,
} from '@/features/admin/AdminUi';
import { UserAvatar, UserRolePill } from '@/features/admin/UserBadges';
import { displayName, formatActivity } from '@/features/admin/adminFormat';
import { useDebounced } from '@/hooks/useDebounced';
import { adminUserAnalysesUrl, adminUserProfilesUrl } from '@/lib/adminRoutes';

const PAGE_SIZE = 10;

const SORT_LABELS: Record<UserSort, string> = {
  last_active: 'sorted by last activity',
  created: 'newest accounts first',
  email: 'sorted by e-mail',
  analyses: 'most analyses first',
};

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [sort, setSort] = useState<UserSort>('last_active');
  const [page, setPage] = useState(1);
  const query = useDebounced(search.trim());

  const filters: UserFilters = {
    page,
    page_size: PAGE_SIZE,
    q: query || undefined,
    role,
    sort,
  };
  const users = useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: () => listUsers(filters),
    placeholderData: keepPreviousData,
  });
  const exportCsv = useMutation({ mutationFn: () => exportUsers(filters) });

  function filterChanged<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  const data = users.data;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Users"
        description="All accounts. Open a user to see their analysis history or analysis profiles."
        actions={
          <Button
            variant="outline"
            className={outlineButtonCls}
            disabled={exportCsv.isPending}
            onClick={() => exportCsv.mutate()}
          >
            <Download aria-hidden /> {exportCsv.isPending ? 'Exporting…' : 'Export CSV'}
          </Button>
        }
      />

      {exportCsv.error && <ErrorNote>{exportCsv.error.message}</ErrorNote>}

      <div className="flex flex-col gap-2 lg:flex-row">
        <SearchInput
          value={search}
          onChange={filterChanged(setSearch)}
          placeholder="Search by name or e-mail…"
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex">
          <FilterSelect
            label="Role"
            value={role}
            onChange={filterChanged(setRole)}
            options={[
              { value: '', label: 'All roles' },
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' },
            ]}
            className="lg:w-40"
          />
          <FilterSelect
            label="Sort"
            value={sort}
            onChange={filterChanged(setSort)}
            options={[
              { value: 'last_active', label: 'Last activity' },
              { value: 'created', label: 'Newest accounts' },
              { value: 'email', label: 'E-mail' },
              { value: 'analyses', label: 'Most analyses' },
            ]}
            className="lg:w-44"
          />
        </div>
      </div>

      <Panel
        title={data ? `${data.total} users` : 'Users'}
        meta={
          data ? `page ${data.page} of ${Math.max(data.pages, 1)} · ${SORT_LABELS[sort]}` : null
        }
        footer={
          data && data.total > 0 ? (
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          ) : undefined
        }
      >
        {users.error ? (
          <TableMessage>Could not load users: {users.error.message}</TableMessage>
        ) : !data ? (
          <TableMessage>Loading users…</TableMessage>
        ) : data.items.length === 0 ? (
          <TableMessage>No users match the filters.</TableMessage>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5]">
                  <th className={thCls}>User</th>
                  <th className={thCls}>Role</th>
                  <th className={thCls}>Analyses</th>
                  <th className={thCls}>Documents</th>
                  <th className={thCls}>Profiles</th>
                  <th className={thCls}>Last active</th>
                  <th className={thCls}>
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {data.items.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/70">
                    <td className={tdCls}>
                      <span className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <span className="min-w-0">
                          <span className="block font-medium text-gray-900">
                            {displayName(user)}
                          </span>
                          <span className="block truncate text-xs text-gray-500">{user.email}</span>
                        </span>
                      </span>
                    </td>
                    <td className={tdCls}>
                      <UserRolePill role={user.role} />
                    </td>
                    <td className={`${tdCls} font-mono text-xs`}>{user.analyses_count}</td>
                    <td className={`${tdCls} font-mono text-xs`}>{user.documents_count}</td>
                    <td className={`${tdCls} font-mono text-xs`}>{user.profiles_count}</td>
                    <td className={`${tdCls} whitespace-nowrap text-xs text-gray-600`}>
                      {formatActivity(user.last_active_at)}
                    </td>
                    <td className={`${tdCls} pr-4 text-right sm:pr-5`}>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={outlineButtonCls}>
                            Open <ChevronDown aria-hidden />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-44 p-1">
                          <Link
                            to={adminUserAnalysesUrl(user.id)}
                            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-gray-100"
                          >
                            <History className="size-4 text-gray-500" aria-hidden /> Analyses
                          </Link>
                          <Link
                            to={adminUserProfilesUrl(user.id)}
                            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-gray-100"
                          >
                            <ListChecks className="size-4 text-gray-500" aria-hidden /> Profiles
                          </Link>
                        </PopoverContent>
                      </Popover>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
