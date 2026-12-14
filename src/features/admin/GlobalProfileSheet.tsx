import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Lock } from 'lucide-react';

import {
  ADMIN_QUERY,
  AdminApiError,
  setGlobalRuleActive,
  type GlobalProfile,
  type GlobalRule,
} from '@/api/admin';
import { getDocumentTypeLabel } from '@/api/documents-wrapper';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

import { ConfirmDialog } from './ConfirmDialog';
import { Pill, Toggle } from './AdminUi';

type Pending = {
  rule: GlobalRule;
  active: boolean;
  related: { id: string; name: string }[];
};

const SEVERITY_TONE = { error: 'red', warning: 'amber', info: 'gray' } as const;

/** Read-only preview of a global profile; only its rules can be turned on and off. */
export function GlobalProfileSheet({
  profile,
  onClose,
}: {
  profile: GlobalProfile | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = useMutation({
    mutationFn: ({ rule, active, force }: { rule: GlobalRule; active: boolean; force: boolean }) =>
      setGlobalRuleActive(profile!.id, rule.id, active, force),
    onSuccess: async () => {
      setPending(null);
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY });
    },
    onError: (err, { rule, active, force }) => {
      // Other rules depend on this one (or it needs disabled ones): ask before changing them too
      if (!force && err instanceof AdminApiError && err.status === 409) {
        const related = (err.body.dependents ?? err.body.dependencies ?? []) as Pending['related'];
        setPending({ rule, active, related });
        return;
      }
      setError(err.message);
    },
  });

  return (
    <Sheet open={profile !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 bg-white p-0 sm:max-w-lg">
        {profile && (
          <>
            <SheetHeader className="border-b border-[#E5E5E5] px-5 py-4">
              <SheetTitle className="pr-8">{profile.name}</SheetTitle>
              <SheetDescription>
                {getDocumentTypeLabel(profile.document_type)} · {profile.active_rule_count} of{' '}
                {profile.rule_count} rules on · used in {profile.usage_count} analyses
              </SheetDescription>
              <p className="flex items-center gap-1.5 text-xs text-gray-500">
                <Lock className="size-3" aria-hidden /> Contents are read-only. Rules can only be
                turned on and off.
              </p>
            </SheetHeader>
            {error && <p className="px-5 pt-3 text-sm text-red-700">{error}</p>}
            {!profile.is_active && (
              <p className="mx-5 mt-3 rounded-lg border border-gray-200 bg-gray-50 p-2.5 text-xs text-gray-600">
                This profile is disabled, so its rules are not used until it is enabled again.
              </p>
            )}
            <ol className="min-h-0 flex-1 divide-y divide-[#F0F0F0] overflow-y-auto">
              {[...profile.rules]
                .sort((a, b) => a.order - b.order)
                .map((rule) => (
                  <li key={rule.id} className="flex items-start gap-3 px-5 py-3">
                    <div className={`min-w-0 flex-1 ${rule.is_active ? '' : 'opacity-60'}`}>
                      <p className="text-sm font-medium text-gray-900">{rule.name}</p>
                      {rule.description && (
                        <p className="mt-0.5 text-xs text-gray-600">{rule.description}</p>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <Pill tone={SEVERITY_TONE[rule.severity] ?? 'gray'}>{rule.severity}</Pill>
                        <Pill>{rule.rule_type.replace(/_/g, ' ')}</Pill>
                        {rule.field_name && (
                          <span className="font-mono text-[11px] text-gray-500">
                            {rule.field_name}
                          </span>
                        )}
                      </div>
                    </div>
                    <Toggle
                      checked={rule.is_active}
                      label={`${rule.is_active ? 'Disable' : 'Enable'} rule ${rule.name}`}
                      disabled={toggle.isPending}
                      onChange={(active) => {
                        setError(null);
                        toggle.mutate({ rule, active, force: false });
                      }}
                    />
                  </li>
                ))}
            </ol>
          </>
        )}
        <ConfirmDialog
          open={pending !== null}
          title={
            pending?.active ? 'Turn on the required rules too?' : 'Turn off dependent rules too?'
          }
          description={
            <>
              <p>
                {pending?.active
                  ? `“${pending?.rule.name}” needs rules that are turned off:`
                  : `Other rules depend on “${pending?.rule.name}”:`}
              </p>
              <ul className="mt-2 list-disc pl-5">
                {pending?.related.map((item) => (
                  <li key={item.id}>{item.name}</li>
                ))}
              </ul>
            </>
          }
          confirmLabel={pending?.active ? 'Turn all on' : 'Turn all off'}
          busy={toggle.isPending}
          onClose={() => setPending(null)}
          onConfirm={() =>
            pending && toggle.mutate({ rule: pending.rule, active: pending.active, force: true })
          }
        />
      </SheetContent>
    </Sheet>
  );
}
