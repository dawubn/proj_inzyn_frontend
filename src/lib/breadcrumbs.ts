import { matchPath } from 'react-router-dom';

import { PROCESSING_ROUTE, parseProcessingIds } from '@/lib/analysisStatus';
import { EDIT_PROFILE_ROUTE, NEW_PROFILE_ROUTE, PROFILES_ROUTE } from '@/lib/profileRoutes';
import {
  ADMIN_ROUTE,
  ADMIN_SETTINGS_ROUTE,
  ADMIN_USER_ANALYSES_ROUTE,
  ADMIN_USER_PROFILE_EDIT_ROUTE,
  ADMIN_USER_PROFILES_ROUTE,
  ADMIN_USERS_ROUTE,
  adminUserAnalysesUrl,
  adminUserProfilesUrl,
} from '@/lib/adminRoutes';

export type Breadcrumb = {
  label: string;
  path: string;
};

const DASHBOARD: Breadcrumb = { label: 'Dashboard', path: '/dashboard' };
const HISTORY: Breadcrumb = { label: 'Analysis history', path: '/history' };
const PROFILES: Breadcrumb = { label: 'Custom profiles', path: PROFILES_ROUTE };
const ADMIN: Breadcrumb = { label: 'Admin panel', path: ADMIN_ROUTE };
const ADMIN_USERS: Breadcrumb = { label: 'Users', path: ADMIN_USERS_ROUTE };

const breadcrumbMap: Record<string, Breadcrumb[]> = {
  '/dashboard': [DASHBOARD],
  '/history': [DASHBOARD, HISTORY],
  '/history/analysis-details': [
    DASHBOARD,
    HISTORY,
    { label: 'Analysis details', path: '/history/analysis-details' },
  ],
  '/document-analysis': [DASHBOARD, { label: 'Document Analysis', path: '/document-analysis' }],
  [PROFILES_ROUTE]: [DASHBOARD, PROFILES],
  [NEW_PROFILE_ROUTE]: [
    DASHBOARD,
    PROFILES,
    { label: 'New custom profile', path: NEW_PROFILE_ROUTE },
  ],
  '/account-details': [DASHBOARD, { label: 'Account details', path: '/account-details' }],
  [ADMIN_ROUTE]: [ADMIN],
  [ADMIN_USERS_ROUTE]: [ADMIN, ADMIN_USERS],
  [ADMIN_SETTINGS_ROUTE]: [ADMIN, { label: 'Global settings', path: ADMIN_SETTINGS_ROUTE }],
};

/** Id of the user an admin page is about (/admin/users/:userId/...), if any. */
export function getBreadcrumbUserId(pathname: string): string | null {
  const match = pathname.match(/^\/admin\/users\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

// Returns the analysis a breadcrumb should describe, if the current page is about one:
// /analysis/:id, /analysis/:id/ocr and the processing page (selected analysis or the first one).
export function getBreadcrumbAnalysisId(pathname: string, search: string): string | null {
  const normalizedPath = pathname.replace(/\/+$/, '');

  if (normalizedPath === PROCESSING_ROUTE) {
    const params = new URLSearchParams(search);
    const selected = params.get('selected')?.trim();

    if (selected) {
      return selected;
    }

    try {
      return parseProcessingIds(params.get('ids'))[0]?.trim() || null;
    } catch {
      return null;
    }
  }

  const match = normalizedPath.match(/^\/analysis\/([^/]+)/);

  return match ? decodeURIComponent(match[1]) : null;
}

export function getBreadcrumbs(
  pathname: string,
  search = '',
  analysisLabel?: string | null,
  userLabel?: string | null,
): Breadcrumb[] {
  const normalizedPath = pathname.replace(/\/+$/, '');

  const profileEdit = matchPath(ADMIN_USER_PROFILE_EDIT_ROUTE, normalizedPath);
  const profiles = profileEdit ?? matchPath(ADMIN_USER_PROFILES_ROUTE, normalizedPath);
  const analyses = matchPath(ADMIN_USER_ANALYSES_ROUTE, normalizedPath);
  const userId = (profiles ?? analyses)?.params.userId;
  if (userId) {
    const user = { label: userLabel ?? 'User', path: adminUserAnalysesUrl(userId) };
    if (analyses) {
      return [ADMIN, ADMIN_USERS, user, { label: 'Analyses', path: normalizedPath }];
    }
    const profilesCrumb = { label: 'Profiles', path: adminUserProfilesUrl(userId) };
    return profileEdit
      ? [
          ADMIN,
          ADMIN_USERS,
          user,
          profilesCrumb,
          { label: 'Edit custom profile', path: normalizedPath },
        ]
      : [ADMIN, ADMIN_USERS, user, profilesCrumb];
  }

  if (normalizedPath === PROCESSING_ROUTE) {
    return [
      DASHBOARD,
      HISTORY,
      {
        label: analysisLabel ?? 'Processing',
        path: `${normalizedPath}${search}`,
      },
    ];
  }

  const ocrMatch = normalizedPath.match(/^\/analysis\/([^/]+)\/ocr$/);

  if (ocrMatch) {
    const analysisId = ocrMatch[1];

    return [
      DASHBOARD,
      HISTORY,
      { label: analysisLabel ?? 'Analysis details', path: `/analysis/${analysisId}` },
      { label: 'Extracted Text', path: normalizedPath },
    ];
  }

  if (normalizedPath.startsWith('/analysis/')) {
    return [
      DASHBOARD,
      HISTORY,
      { label: analysisLabel ?? 'Analysis details', path: normalizedPath },
    ];
  }

  if (matchPath(EDIT_PROFILE_ROUTE, normalizedPath)) {
    return [DASHBOARD, PROFILES, { label: 'Edit custom profile', path: normalizedPath }];
  }

  const mappedBreadcrumbs = breadcrumbMap[normalizedPath];

  if (mappedBreadcrumbs) {
    return mappedBreadcrumbs;
  }

  return [DASHBOARD];
}
