import { matchPath } from 'react-router-dom';

import { PROCESSING_ROUTE, parseProcessingIds } from '@/lib/analysisStatus';
import { EDIT_PROFILE_ROUTE, NEW_PROFILE_ROUTE, PROFILES_ROUTE } from '@/lib/profileRoutes';

export type Breadcrumb = {
  label: string;
  path: string;
};

const DASHBOARD: Breadcrumb = { label: 'Dashboard', path: '/dashboard' };
const HISTORY: Breadcrumb = { label: 'Analysis history', path: '/history' };
const PROFILES: Breadcrumb = { label: 'Custom profiles', path: PROFILES_ROUTE };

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
};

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
): Breadcrumb[] {
  const normalizedPath = pathname.replace(/\/+$/, '');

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
