import type { UserRole, UserSummary } from '@/api/admin';

import { initials } from './adminFormat';
import { Pill } from './AdminUi';

export function UserAvatar({
  user,
  size = 'sm',
}: {
  user: Pick<UserSummary, 'name' | 'surname' | 'email'>;
  size?: 'sm' | 'lg';
}) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full border border-[#E5E5E5] bg-white font-semibold text-gray-700 ${
        size === 'lg' ? 'size-12 text-sm' : 'size-8 text-[11px]'
      }`}
    >
      {initials(user)}
    </span>
  );
}

export function UserRolePill({ role }: { role: UserRole }) {
  return <Pill>{role === 'admin' ? 'Admin' : 'User'}</Pill>;
}
