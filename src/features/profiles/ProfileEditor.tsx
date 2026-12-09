import { useState } from 'react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';

import { DOCUMENT_TYPE_LABELS } from '@/api/documents-wrapper';
import type {
  ProfileTemplateCatalog,
  ValidationProfile,
  ValidationProfileWrite,
  ValidationRuleDraft,
} from '@/api/validationProfiles';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  profileInputClass,
  profileOutlineButtonClass,
  profilePageClass,
  profilePanelClass,
  profilePanelHeaderClass,
  profilePrimaryButtonClass,
  profileTitleClass,
} from './profileStyles';
import RuleEditor from './RuleEditor';
import DocumentRuleEditor from './DocumentRuleEditor';
import ProfileRuleCatalogue from './ProfileRuleCatalogue';
import { documentRuleIsComplete, emptyClause } from './documentRuleDraft';

type Row = { id: string; rule: ValidationRuleDraft };
const LIMIT = 40;

interface Props {
  profile?: ValidationProfile;
  catalogue: ProfileTemplateCatalog;
  saving: boolean;
  saveError: string;
  onSave: (data: ValidationProfileWrite, revision?: number) => void;
  onCancel: () => void;
}

function asRow(rule: ValidationRuleDraft): Row {
  return {
    id: crypto.randomUUID(),
    rule: rule.severity === 'info' ? { ...rule, severity: 'warning' } : rule,
  };
}

function sourceType(rule: ValidationRuleDraft) {
  return 'source_document_type' in rule ? (rule.source_document_type ?? null) : null;
}

function rulesConflict(first: ValidationRuleDraft, second: ValidationRuleDraft) {
  if (sourceType(first) !== sourceType(second)) return false;
  return (
    first.name.trim().toLowerCase() === second.name.trim().toLowerCase() ||
    (first.kind === 'template' &&
      second.kind === 'template' &&
      first.template_key === second.template_key)
  );
}

export default function ProfileEditor({
  profile,
  catalogue,
  saving,
  saveError,
  onSave,
  onCancel,
}: Props) {
  const [name, setName] = useState(profile?.name ?? '');
  const [description, setDescription] = useState(profile?.description ?? '');
  const [baseRevision] = useState(profile?.revision);
  const [rows, setRows] = useState<Row[]>(() => (profile?.rules ?? []).map(asRow));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const remainingSlots = LIMIT - rows.length;
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0];
  const selectedSourceType = selected ? sourceType(selected.rule) : null;
  const fields =
    catalogue.profiles.find((group) => group.document_type === selectedSourceType)?.fields ?? [];
  const templates = catalogue.profiles.flatMap((group) => group.rules);
  const selectedTemplate = selected?.rule.kind === 'template' ? selected.rule.template_key : null;

  function isAdded(candidate: ValidationRuleDraft) {
    return rows.some(({ rule }) => rulesConflict(rule, candidate));
  }

  function addRules(candidates: ValidationRuleDraft[]) {
    const additions: Row[] = [];
    for (const candidate of candidates) {
      if (isAdded(candidate) || additions.some(({ rule }) => rulesConflict(rule, candidate)))
        continue;
      additions.push(asRow(structuredClone(candidate)));
    }
    if (!additions.length || additions.length > remainingSlots) return;
    setRows([...rows, ...additions]);
    setSelectedId(additions[0].id);
  }

  function addRule() {
    const next = asRow({
      kind: 'document_rule',
      name: '',
      description: null,
      severity: 'error',
      message: null,
      assertion: emptyClause(),
      when: null,
    });
    setRows([...rows, next]);
    setSelectedId(next.id);
  }

  function save() {
    if (!name.trim() || !rows.length) {
      setFormError('Enter a name and add at least one rule.');
      return;
    }
    const invalid = rows.find(({ rule }) => {
      if (!rule.name.trim()) return true;
      if (rule.kind === 'template') {
        return rule.format_pattern != null && !rule.format_pattern.trim();
      }
      if (rule.kind === 'document_contains') return !rule.phrase.trim();
      if (rule.kind === 'document_rule') return !documentRuleIsComplete(rule);
      return !rule.field_name || (rule.kind === 'regex_match' && !rule.pattern.trim());
    });
    if (invalid) {
      setSelectedId(invalid.id);
      setFormError('Complete the name and settings of each rule.');
      return;
    }
    setFormError('');
    onSave(
      {
        name: name.trim(),
        description: description.trim() || null,
        rules: rows.map(({ rule }) => rule),
      },
      baseRevision,
    );
  }

  return (
    <div className={`${profilePageClass} space-y-5`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className={profileTitleClass}>
          {profile ? 'Edit custom profile' : 'New custom profile'}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className={`h-10 px-4 ${profileOutlineButtonClass}`}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button className={profilePrimaryButtonClass} onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </Button>
        </div>
      </div>
      {(formError || saveError) && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {formError || saveError}
        </p>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.36fr)] lg:gap-5">
        <div className="@container grid min-w-0 gap-4 lg:gap-5">
          <div className="grid gap-4 @min-[42rem]:grid-cols-2 lg:gap-5">
            <Card className={profilePanelClass}>
              <CardHeader className={profilePanelHeaderClass}>
                <CardTitle role="heading" aria-level={2}>
                  Profile details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-4 sm:p-5">
                <div className="grid gap-2">
                  <Label htmlFor="profile-name">Profile name</Label>
                  <Input
                    id="profile-name"
                    className={`h-10 ${profileInputClass}`}
                    value={name}
                    maxLength={255}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="profile-description">
                    Description <span className="text-gray-500">(optional)</span>
                  </Label>
                  <Textarea
                    id="profile-description"
                    className={profileInputClass}
                    value={description}
                    maxLength={1000}
                    rows={3}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
            <Card className={profilePanelClass}>
              <CardHeader className={profilePanelHeaderClass}>
                <CardTitle
                  role="heading"
                  aria-level={2}
                  className="flex items-center justify-between gap-2"
                >
                  Validation rules
                  <span
                    className="text-xs font-normal tabular-nums text-gray-600"
                    aria-label={`${rows.length} of ${LIMIT} rules`}
                  >
                    {rows.length}/{LIMIT}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4 sm:p-5">
                {!rows.length && (
                  <div className="flex items-center gap-3 rounded-lg border border-dashed border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                    <ListChecks className="size-4 shrink-0" aria-hidden />
                    <p>Add a rule from the catalogue or create your own.</p>
                  </div>
                )}
                {!!rows.length && (
                  <ScrollArea className="[&_[data-slot=scroll-area-viewport]]:max-h-72">
                    <ul className="grid gap-2 pr-2">
                      {rows.map(({ id, rule }) => (
                        <li
                          key={id}
                          className={cn(
                            'flex min-w-0 items-center gap-0.5 rounded-lg border border-gray-200 p-1',
                            selected?.id === id && 'border-gray-400 bg-gray-100',
                          )}
                        >
                          <Button
                            aria-pressed={selected?.id === id}
                            variant="ghost"
                            className="h-auto min-h-8 min-w-0 flex-1 justify-start py-1.5 text-gray-900 hover:bg-gray-100 aria-pressed:font-semibold"
                            onClick={() => setSelectedId(id)}
                          >
                            <span className="min-w-0 text-left">
                              <span className="block truncate">
                                {rule.name.trim() || 'Untitled rule'}
                              </span>
                              {'source_document_type' in rule && rule.source_document_type && (
                                <span className="block truncate text-xs font-normal text-gray-600">
                                  {DOCUMENT_TYPE_LABELS[rule.source_document_type]}
                                </span>
                              )}
                            </span>
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="rounded-md text-gray-600 hover:bg-red-50 hover:text-red-700"
                            aria-label={`Remove ${rule.name || 'untitled rule'}`}
                            onClick={() =>
                              setRows((previous) => previous.filter((row) => row.id !== id))
                            }
                          >
                            <Trash2 />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                )}
                <Button
                  variant="outline"
                  className={profileOutlineButtonClass}
                  onClick={addRule}
                  disabled={remainingSlots === 0}
                >
                  <Plus /> Add custom rule
                </Button>
              </CardContent>
            </Card>
          </div>
          {selected &&
            (selected.rule.kind === 'document_rule' ? (
              <DocumentRuleEditor
                key={selected.id}
                rule={selected.rule}
                canGenerate={catalogue.generation_available}
                onChange={(rule) =>
                  setRows((previous) =>
                    previous.map((row) => (row.id === selected.id ? { ...row, rule } : row)),
                  )
                }
              />
            ) : (
              <RuleEditor
                key={selected.id}
                rule={selected.rule}
                documentType={selectedSourceType}
                fields={fields}
                canGenerate={catalogue.generation_available}
                template={templates.find((template) => template.key === selectedTemplate)}
                onChange={(rule) =>
                  setRows((previous) =>
                    previous.map((row) => (row.id === selected.id ? { ...row, rule } : row)),
                  )
                }
              />
            ))}
        </div>
        <ProfileRuleCatalogue
          catalogue={catalogue}
          editingId={profile?.id}
          remainingSlots={remainingSlots}
          alreadyAdded={isAdded}
          onAdd={addRules}
        />
      </div>
    </div>
  );
}
