import { useQuery } from '@tanstack/react-query';
import { NavLink } from 'react-router-dom';

import { adminKeys, getUser, type AdminUserDetail } from '@/api/admin';
import { adminUserAnalysesUrl, adminUserProfilesUrl } from '@/lib/adminRoutes';

import { displayName, formatActivity, formatDay } from './adminFormat';
import { ErrorNote, StatCard, TableMessage } from './AdminUi';
import { UserAvatar, UserRolePill } from './UserBadges';

const tabCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm transition-colors ${
    isActive ? 'bg-white font-medium text-black shadow-sm' : 'text-gray-600 hover:text-black'
  }`;

/** Name, counters and the Analyses / Profiles switch of the user pages. */
export function AdminUserHeader({
  userId,
  children,
}: {
  userId: string;
  children: (user: AdminUserDetail) => React.ReactNode;
}) {
  const user = useQuery({ queryKey: adminKeys.user(userId), queryFn: () => getUser(userId) });

  if (user.error) return <ErrorNote>{user.error.message}</ErrorNote>;
  if (!user.data) return <TableMessage>Loading user…</TableMessage>;

  const data = user.data;
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar user={data} size="lg" />
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight text-[#0A0A0A] sm:text-3xl">
              {displayName(data)}
              <UserRolePill role={data.role} />
            </h1>
            <p className="mt-1 text-sm text-gray-600 [overflow-wrap:anywhere]">
              {data.email} · joined {formatDay(data.created_at).replace(/\//g, '.')} · last active{' '}
              {formatActivity(data.last_active_at)}
            </p>
          </div>
        </div>
        <nav aria-label="User" className="flex gap-1 rounded-lg bg-[#EBEBEB] p-1">
          <NavLink to={adminUserAnalysesUrl(data.id)} className={tabCls}>
            Analyses
          </NavLink>
          <NavLink to={adminUserProfilesUrl(data.id)} className={tabCls}>
            Profiles
          </NavLink>
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Documents" value={data.documents_count} />
        <StatCard label="Analyses" value={data.analyses_count} />
        <StatCard label="Irregularities detected" value={data.irregularities_count} />
        <StatCard label="Analysis profiles" value={data.profiles_count} />
      </div>

      {children(data)}
    </div>
  );
}
