import { useQuery } from '@tanstack/react-query';
import { Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

import { adminKeys, getSettings } from '@/api/admin';
import { ANALYSIS_OPTIONS_QUERY, fetchAnalysisOptions } from '@/api/documents-wrapper';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMe } from '@/hooks/auth/useMe';
import { ADMIN_SETTINGS_ROUTE } from '@/lib/adminRoutes';
import {
  groupRestrictions,
  mergeRestrictions,
  restrictionsFromAdminSettings,
  restrictionsFromOptions,
} from '@/lib/globalRestrictions';

const REFRESH_MS = 60_000;

/**
 * Diamond with "!" in the header while any global setting limits the analysis: a stage
 * turned off or required, an AI model, a document-type profile or a rule disabled.
 */
export default function GlobalSettingsIndicator() {
  const { data: user } = useMe();
  const isAdmin = user?.role === 'admin';

  const options = useQuery({
    // Shared with the analysis form and the admin settings, so all stay in sync
    queryKey: ANALYSIS_OPTIONS_QUERY,
    queryFn: fetchAnalysisOptions,
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
    retry: 1,
  });
  // Administrators see every disabled model, profile and rule by name
  const adminSettings = useQuery({
    queryKey: adminKeys.settings,
    queryFn: getSettings,
    enabled: isAdmin,
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
    retry: 1,
  });

  const groups = groupRestrictions(
    mergeRestrictions(
      options.data ? restrictionsFromOptions(options.data) : [],
      isAdmin && adminSettings.data ? restrictionsFromAdminSettings(adminSettings.data) : [],
    ),
  );
  if (!groups.length) return null;

  const label = 'Some features are limited by global settings';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          title={label}
          className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-gray-50"
        >
          <span aria-hidden className="absolute size-5 rotate-45 rounded-[4px] bg-amber-500" />
          <span aria-hidden className="relative text-xs font-bold leading-none text-white">
            !
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <p className="border-b border-gray-100 px-4 py-3 text-sm font-semibold">
          Set by the administrator
        </p>
        <div className="max-h-96 space-y-3 overflow-y-auto px-4 py-3">
          {groups.map(({ group, title, items }) => (
            <section key={group}>
              <p className="mb-1 text-xs font-semibold text-gray-500">{title}</p>
              <ul className="space-y-1.5 text-sm text-gray-700">
                {items.map((item) => (
                  <li key={`${item.group}:${item.id}`} className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className="mt-[7px] size-1.5 shrink-0 rotate-45 bg-amber-500"
                    />
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {item.label}
                      {item.detail && <span className="text-gray-500"> · {item.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {isAdmin && (
          <Link
            to={ADMIN_SETTINGS_ROUTE}
            className="flex items-center gap-2 border-t border-gray-100 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-black"
          >
            <Settings className="size-4" aria-hidden /> Manage global settings
          </Link>
        )}
      </PopoverContent>
    </Popover>
  );
}
