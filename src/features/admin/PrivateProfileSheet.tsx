import { useQuery } from '@tanstack/react-query';

import { adminKeys, getPrivateProfile } from '@/api/admin';
import type { ValidationRuleDraft } from '@/api/validationProfiles';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

import { Pill } from './AdminUi';

const KIND_LABELS: Record<ValidationRuleDraft['kind'], string> = {
  template: 'template',
  required_field: 'required field',
  document_contains: 'text in document',
  document_rule: 'document rule',
  regex_match: 'pattern',
};

const SEVERITY_TONE = { error: 'red', warning: 'amber', info: 'gray' } as const;

function ruleDetail(rule: ValidationRuleDraft) {
  switch (rule.kind) {
    case 'document_contains':
      return `Contains “${rule.phrase}”`;
    case 'regex_match':
      return `${rule.field_name} matches ${rule.pattern}`;
    case 'required_field':
      return rule.field_name;
    case 'template':
      return rule.template_key;
    default:
      return null;
  }
}

/** Read-only preview of a user's private profile. */
export function PrivateProfileSheet({
  profileId,
  onClose,
}: {
  profileId: string | null;
  onClose: () => void;
}) {
  const profile = useQuery({
    queryKey: adminKeys.privateProfile(profileId ?? ''),
    queryFn: () => getPrivateProfile(profileId!),
    enabled: profileId !== null,
    staleTime: 0,
  });
  const data = profile.data;

  return (
    <Sheet open={profileId !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 bg-white p-0 sm:max-w-lg">
        <SheetHeader className="border-b border-[#E5E5E5] px-5 py-4">
          <SheetTitle className="pr-8">{data?.name ?? 'Profile'}</SheetTitle>
          <SheetDescription>
            {data
              ? `${data.rules.length} rules · version ${data.revision}`
              : 'Loading the profile…'}
          </SheetDescription>
          {data?.description && <p className="text-sm text-gray-600">{data.description}</p>}
        </SheetHeader>
        {profile.error && <p className="p-5 text-sm text-red-700">{profile.error.message}</p>}
        <ol className="min-h-0 flex-1 divide-y divide-[#F0F0F0] overflow-y-auto">
          {data?.rules.map((rule, index) => (
            <li key={`${rule.name}-${index}`} className="px-5 py-3">
              <p className="text-sm font-medium text-gray-900">{rule.name}</p>
              {(rule.description || rule.message) && (
                <p className="mt-0.5 text-xs text-gray-600">{rule.description || rule.message}</p>
              )}
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Pill tone={SEVERITY_TONE[rule.severity] ?? 'gray'}>{rule.severity}</Pill>
                <Pill>{KIND_LABELS[rule.kind] ?? rule.kind}</Pill>
                {ruleDetail(rule) && (
                  <span className="font-mono text-[11px] text-gray-500 [overflow-wrap:anywhere]">
                    {ruleDetail(rule)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </SheetContent>
    </Sheet>
  );
}
