// Notifications of the signed-in user: changes an administrator made to their data
// and analyses that finished. The backend writes the texts.
import { API_URL, authorizedFetch } from '@/api/auth/auth';

export type NotificationKind =
  | 'analysis_completed'
  | 'analysis_failed'
  | 'analysis_started_by_admin'
  | 'analysis_cancelled_by_admin'
  | 'analysis_deleted_by_admin'
  | 'profile_updated_by_admin'
  | 'profile_deleted_by_admin'
  | 'profile_blocked_by_admin'
  | 'profile_unblocked_by_admin'
  | (string & {});

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string | null;
  /** Analysis the notification is about; it can be opened from the list */
  analysis_id: string | null;
  created_at: string;
  read_at: string | null;
};

export type NotificationList = {
  items: AppNotification[];
  unread_count: number;
};

export const NOTIFICATIONS_QUERY = ['notifications'] as const;

const EMPTY: NotificationList = { items: [], unread_count: 0 };

export async function listNotifications(limit = 20): Promise<NotificationList> {
  const response = await authorizedFetch(`${API_URL}/api/v1/notifications?limit=${limit}`);
  // A backend without notifications yet answers 404: show an empty list
  if (response.status === 404) return EMPTY;
  if (!response.ok) throw new Error('Could not load notifications.');
  return (await response.json()) as NotificationList;
}

export async function markAllNotificationsRead(): Promise<void> {
  const response = await authorizedFetch(`${API_URL}/api/v1/notifications/read-all`, {
    method: 'POST',
  });
  if (!response.ok && response.status !== 404) {
    throw new Error('Could not mark notifications as read.');
  }
}
