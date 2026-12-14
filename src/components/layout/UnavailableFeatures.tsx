import { useQuery } from '@tanstack/react-query';

import { fetchAnalysisOptions } from '@/api/documents-wrapper';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { STAGE_NAMES, unavailableStages } from '@/lib/analysisOptions';

/** Diamond with "!" in the header while any part of the analysis is turned off for everyone. */
export default function UnavailableFeatures() {
  const { data } = useQuery({
    // Same key as the analysis settings, so both stay in sync
    queryKey: ['analysis-options'],
    queryFn: fetchAnalysisOptions,
    staleTime: 60_000,
    refetchInterval: 60_000,
    retry: 1,
  });

  const stages = data ? unavailableStages(data) : [];
  if (!stages.length) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Some features are currently unavailable"
          title="Some features are currently unavailable"
          className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-gray-50"
        >
          <span aria-hidden className="absolute size-5 rotate-45 rounded-[4px] bg-amber-500" />
          <span aria-hidden className="relative text-xs font-bold leading-none text-white">
            !
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        <p className="border-b border-gray-100 px-4 py-3 text-sm font-semibold">
          Currently unavailable
        </p>
        <ul className="space-y-1.5 px-4 py-3 text-sm text-gray-700">
          {stages.map((stage) => (
            <li key={stage} className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 rotate-45 bg-amber-500" />
              {STAGE_NAMES[stage] ?? stage}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
