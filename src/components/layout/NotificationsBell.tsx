import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import {
  NOTIFICATIONS_QUERY,
  listNotifications,
  markAllNotificationsRead,
  type AppNotification,
} from '@/api/notifications';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

function formatWhen(iso: string) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (date.toDateString() === new Date().toDateString()) return `today ${time}`;
  return `${date.toLocaleDateString('en-GB').replace(/\//g, '.')} ${time}`;
}

/** Bell with the user's notifications; opening it marks them as read. */
export default function NotificationsBell() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: NOTIFICATIONS_QUERY,
    queryFn: () => listNotifications(),
    refetchInterval: 30_000,
    retry: false,
  });
  const markRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY }),
  });

  const unread = data?.unread_count ?? 0;
  const items = data?.items ?? [];

  function open(item: AppNotification) {
    if (item.analysis_id) navigate(`/analysis/${item.analysis_id}`);
  }

  return (
    <Popover
      onOpenChange={(isOpen) => {
        if (!isOpen && unread > 0) markRead.mutate();
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-gray-600 hover:bg-gray-50"
        >
          <Bell size={18} aria-hidden />
          {unread > 0 && (
            <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#a33636] px-1 text-[10px] font-semibold leading-none text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <p className="border-b border-gray-100 px-4 py-3 text-sm font-semibold">Notifications</p>
        {items.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-gray-500">No notifications.</p>
        ) : (
          <ul className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => open(item)}
                  disabled={!item.analysis_id}
                  className="flex w-full gap-2.5 px-4 py-3 text-left enabled:cursor-pointer enabled:hover:bg-gray-50"
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${item.read_at ? 'bg-transparent' : 'bg-[#a33636]'}`}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-gray-900">{item.title}</span>
                    {item.message && (
                      <span className="mt-0.5 block text-xs text-gray-600 [overflow-wrap:anywhere]">
                        {item.message}
                      </span>
                    )}
                    <span className="mt-1 block text-[11px] text-gray-400">
                      {formatWhen(item.created_at)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
