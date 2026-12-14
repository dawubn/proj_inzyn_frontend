import { Navigate } from 'react-router-dom';

import { useMe } from '@/hooks/auth/useMe';

/** Lets only administrators in; everyone else goes back to the dashboard. */
export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useMe();

  if (isLoading) return null;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return children;
}
