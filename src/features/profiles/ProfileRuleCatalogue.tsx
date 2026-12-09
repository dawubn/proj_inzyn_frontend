import { Check, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { DocumentType } from '@/api/generated/model/documentType';
import { DOCUMENT_TYPE_LABELS } from '@/api/documents-wrapper';
import type {
  ProfileTemplateCatalog,
  TemplateRule,
  ValidationRuleDraft,
} from '@/api/validationProfiles';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  useValidationProfile,
  useValidationProfiles,
} from '@/hooks/analysis/useValidationProfiles';
import { cn } from '@/lib/utils';
import {
  profileOutlineButtonClass,
  profilePanelClass,
  profilePanelHeaderClass,
} from './profileStyles';

const COMMON_CHECKS = [
  'has_signature',
  'has_date',
  'has_parties_section',
  'has_attachments_section',
];

type RuleActions = {
  remainingSlots: number;
  alreadyAdded: (rule: ValidationRuleDraft) => boolean;
  onAdd: (rules: ValidationRuleDraft[]) => void;
};

function fromTemplate(rule: TemplateRule, source: DocumentType): ValidationRuleDraft {
  return {
    kind: 'template',
    template_key: rule.key,
    source_document_type: source,
    name: rule.name,
    description: rule.description,
    severity: rule.severity,
    message: null,
  };
}

function CataloguePanel({
  title,
  highlighted,
  children,
}: {
  title: string;
  highlighted?: boolean;
  children: ReactNode;
}) {
  return (
    <Card className={cn(profilePanelClass, highlighted && 'border-slate-300 bg-slate-50')}>
      <CardHeader
        className={cn(profilePanelHeaderClass, highlighted && 'border-slate-200 bg-slate-100')}
      >
        <CardTitle role="heading" aria-level={2}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2.5">{children}</CardContent>
    </Card>
  );
}

function CatalogueGroup({
  value,
  title,
  children,
}: {
  value: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <AccordionItem className="rounded-lg border border-gray-200" value={value}>
      <AccordionTrigger className="cursor-pointer wrap-anywhere px-3 hover:bg-gray-50 hover:no-underline focus-visible:ring-gray-300 aria-expanded:rounded-b-none aria-expanded:bg-gray-100">
        {title}
      </AccordionTrigger>
      <AccordionContent className="h-auto space-y-2 border-t border-gray-200 p-2.5">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

function RuleChoice({
  rule,
  sourceLabel,
  remainingSlots,
  alreadyAdded,
  onAdd,
}: RuleActions & { rule: ValidationRuleDraft; sourceLabel?: string }) {
  const added = alreadyAdded(rule);

  return (
    <li className="flex items-center justify-between gap-2 px-1.5 py-0.5 text-sm text-gray-800">
      <span className="min-w-0 wrap-anywhere">
        {rule.name}
        {sourceLabel && <span className="block text-xs text-gray-600">{sourceLabel}</span>}
      </span>
      <Button
        type="button"
        size="icon-sm"
        variant="outline"
        className={`shrink-0 rounded-md ${profileOutlineButtonClass}`}
        aria-label={`Add ${rule.name}`}
        title={added ? 'A matching rule is already in this profile' : undefined}
        disabled={added || remainingSlots === 0}
        onClick={() => onAdd([rule])}
      >
        {added ? <Check /> : <Plus />}
      </Button>
    </li>
  );
}

function RuleChoices({
  rules,
  showSource = false,
  ...actions
}: RuleActions & { rules: ValidationRuleDraft[]; showSource?: boolean }) {
  const [showCapacityMessage, setShowCapacityMessage] = useState(false);
  const rulesToCopy = rules.filter((rule) => !actions.alreadyAdded(rule));
  const exceedsCapacity = rulesToCopy.length > actions.remainingSlots;

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={profileOutlineButtonClass}
        disabled={rulesToCopy.length === 0}
        onClick={() => {
          setShowCapacityMessage(exceedsCapacity);
          if (!exceedsCapacity) actions.onAdd(rulesToCopy);
        }}
      >
        <Plus /> Copy all checks
      </Button>
      {showCapacityMessage && exceedsCapacity && (
        <p role="alert" className="rounded-md bg-red-50 px-2 py-1.5 text-sm text-red-700">
          Cannot copy {rulesToCopy.length} {rulesToCopy.length === 1 ? 'check' : 'checks'}. This
          profile has room for {actions.remainingSlots} more.
        </p>
      )}
      <ul className="grid gap-1">
        {rules.map((rule) => {
          const source = 'source_document_type' in rule ? rule.source_document_type : null;
          return (
            <RuleChoice
              key={`${source ?? ''}:${rule.name}`}
              rule={rule}
              sourceLabel={showSource && source ? DOCUMENT_TYPE_LABELS[source] : undefined}
              {...actions}
            />
          );
        })}
      </ul>
    </>
  );
}

function SavedProfileChoices({ profileId, ...actions }: RuleActions & { profileId: string }) {
  const profile = useValidationProfile(profileId);

  if (profile.error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {profile.error.message}
      </p>
    );
  }
  if (!profile.data) {
    return (
      <p role="status" className="text-sm text-gray-600">
        Loading rules…
      </p>
    );
  }
  return <RuleChoices rules={profile.data.rules} showSource {...actions} />;
}

export default function ProfileRuleCatalogue({
  catalogue,
  editingId,
  ...actions
}: RuleActions & { catalogue: ProfileTemplateCatalog; editingId?: string }) {
  const profiles = useValidationProfiles();
  const savedProfiles = profiles.data?.filter(({ id }) => id !== editingId) ?? [];
  const contract = catalogue.profiles.find(
    (group) => group.document_type === DocumentType.contract,
  );

  return (
    <aside
      aria-label="Available rules"
      className="min-w-0 border-t-4 border-gray-400 pt-4 lg:sticky lg:top-4 lg:border-t-0 lg:pt-0 lg:before:absolute lg:before:inset-y-0 lg:before:-left-3 lg:before:w-1 lg:before:rounded-full lg:before:bg-gray-400"
    >
      <ScrollArea
        type="auto"
        className="[&_[data-slot=scroll-area-viewport]]:max-h-[60dvh] lg:[&_[data-slot=scroll-area-viewport]]:max-h-[max(12rem,calc(100dvh-14rem))] lg:[&_[data-slot=scroll-area-viewport]]:overscroll-contain"
      >
        <div className="grid min-w-0 gap-4 px-0.5 pb-0.5 pr-3">
          {contract && (
            <CataloguePanel title="Common checks" highlighted>
              <ul className="grid gap-1">
                {COMMON_CHECKS.map((field) => {
                  const rule = contract.rules.find(
                    ({ field_name, rule_type }) =>
                      field_name === field && rule_type === 'required_field',
                  );
                  return (
                    rule && (
                      <RuleChoice
                        key={rule.key}
                        rule={fromTemplate(rule, contract.document_type)}
                        {...actions}
                      />
                    )
                  );
                })}
              </ul>
            </CataloguePanel>
          )}
          <div className="grid min-w-0 gap-3">
            <CataloguePanel title="Built-in rule catalogue">
              <Accordion type="multiple" className="gap-2">
                {catalogue.profiles.map(({ document_type: source, rules }) => (
                  <CatalogueGroup key={source} value={source} title={DOCUMENT_TYPE_LABELS[source]}>
                    <RuleChoices
                      rules={rules.map((rule) => fromTemplate(rule, source))}
                      {...actions}
                    />
                  </CatalogueGroup>
                ))}
              </Accordion>
            </CataloguePanel>
            <CataloguePanel title="Rules from saved profiles">
              {profiles.error ? (
                <p role="alert" className="px-1.5 py-1 text-sm text-red-700">
                  {profiles.error.message}
                </p>
              ) : profiles.isPending ? (
                <p role="status" className="px-1.5 py-1 text-sm text-gray-600">
                  Loading profiles…
                </p>
              ) : savedProfiles.length === 0 ? (
                <p className="px-1.5 py-1 text-sm text-gray-600">No other saved profiles yet.</p>
              ) : (
                <Accordion type="single" collapsible className="gap-2">
                  {savedProfiles.map(({ id, name }) => (
                    <CatalogueGroup key={id} value={id} title={name}>
                      <SavedProfileChoices profileId={id} {...actions} />
                    </CatalogueGroup>
                  ))}
                </Accordion>
              )}
            </CataloguePanel>
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
