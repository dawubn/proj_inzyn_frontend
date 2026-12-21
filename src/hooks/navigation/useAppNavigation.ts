import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LayoutDashboard, History, FileText, Settings, User } from 'lucide-react';

import { useLogout } from '@/api/auth-wrapper';
import { fetchAllDocuments, getAnalysisStatus } from '@/api/documents-wrapper';
import { adminKeys, getUser } from '@/api/admin';
import { getBreadcrumbAnalysisId, getBreadcrumbs, getBreadcrumbUserId } from '@/lib/breadcrumbs';
import { PROFILES_ROUTE } from '@/lib/profileRoutes';

export const menuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Analysis history', path: '/history', icon: History },
  { label: 'Document Analysis', path: '/document-analysis', icon: FileText },
  { label: 'Custom profiles', path: PROFILES_ROUTE, icon: Settings },
  { label: 'Account details', path: '/account-details', icon: User },
];

export function useAppNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const logoutMutation = useLogout();

  const currentPath = location.pathname;
  const analysisId = getBreadcrumbAnalysisId(location.pathname, location.search);

  // Same query keys as the pages use, so the data usually comes straight from the cache
  const { data: analysis } = useQuery({
    queryKey: ['analysis-status', analysisId],
    queryFn: () => getAnalysisStatus(analysisId as string),
    enabled: !!analysisId,
    staleTime: 30_000,
  });

  const { data: documents } = useQuery({
    queryKey: ['user-documents-all'],
    queryFn: fetchAllDocuments,
    enabled: !!analysisId,
    staleTime: 30_000,
  });

  const documentName = documents?.find(
    (document) => document.id === analysis?.document_id,
  )?.original_filename;

  const analysisLabel = analysisId
    ? `${documentName ?? 'Analysis'} (ID: ${analysisId.slice(0, 8)})`
    : null;

  // Admin pages about one user show the user's e-mail; same query key as the user page
  const userId = getBreadcrumbUserId(location.pathname);
  const { data: adminUser } = useQuery({
    queryKey: adminKeys.user(userId ?? ''),
    queryFn: () => getUser(userId as string),
    enabled: !!userId,
    staleTime: 30_000,
  });

  const breadcrumbs = getBreadcrumbs(
    location.pathname,
    location.search,
    analysisLabel,
    adminUser?.email,
  );

  function handleLogout() {
    logoutMutation.mutate();
  }

  return {
    navigate,
    currentPath,
    breadcrumbs,
    handleLogout,
  };
}
