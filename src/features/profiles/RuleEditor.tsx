import { useState } from 'react';
import { Braces, Search, Sparkles } from 'lucide-react';

import {
  generateValidationRule,
  testValidationRule,
  type ProfileField,
  type DocumentRule,
  type RuleExample,
  type RuleExampleResult,
  type RuleSeverity,
  type TemplateRule,
  type ValidationRuleDraft,
} from '@/api/validationProfiles';
import type { DocumentType } from '@/api/generated/model/documentType';
import { DOCUMENT_TYPE_LABELS } from '@/api/documents-wrapper';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import RuleTestPanel from './RuleTestPanel';
import {
  profileInputClass,
  profileOutlineButtonClass,
  profilePanelClass,
  profilePanelHeaderClass,
  profilePrimaryButtonClass,
} from './profileStyles';

interface Props {
  rule: Exclude<ValidationRuleDraft, DocumentRule>;
  template?: TemplateRule;
  documentType: DocumentType | null;
  fields: ProfileField[];
  canGenerate: boolean;
  onChange: (rule: ValidationRuleDraft) => void;
}

export default function RuleEditor({
  rule,
  template,
  documentType,
  fields,
  canGenerate,
  onChange,
}: Props) {
  const [validExample, setValidExample] = useState('');
  const [invalidExample, setInvalidExample] = useState('');
  const [result, setResult] = useState<RuleExampleResult[]>([]);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState<'generate' | 'test' | null>(null);
  const isRegex = rule.kind === 'regex_match';
  const isText = rule.kind === 'document_contains';
  const pattern = rule.kind === 'template' ? rule.format_pattern : isRegex ? rule.pattern : null;
  const hasFormat = pattern != null;
  const formatDescription = rule.kind === 'template' ? rule.format_description : rule.description;
  const formatField =
    rule.kind === 'template' ? template?.field_name : isRegex ? rule.field_name : '';
  const generationHint = !canGenerate
    ? 'AI generation is unavailable on this server.'
    : documentType && formatField && (formatDescription?.trim().length ?? 0) >= 3
      ? null
      : 'Describe the expected format of the field to generate a pattern.';
  const selectableFields = fields.filter((field) => !isRegex || field.supports_regex);
  const examples: RuleExample[] = [
    ...(validExample.trim() ? [{ value: validExample, expected: 'pass' as const }] : []),
    ...(invalidExample.trim() ? [{ value: invalidExample, expected: 'fail' as const }] : []),
  ];

  function update(next: ValidationRuleDraft) {
    setResult([]);
    setExplanation('');
    setError('');
    onChange(next);
  }

  function changeKind(kind: 'regex_match' | 'required_field') {
    if (rule.kind === 'template' || rule.kind === 'document_contains' || rule.kind === kind) return;
    const { name, description, severity, message } = rule;
    const common = { name, description, severity, message, source_document_type: documentType };
    if (kind === 'regex_match') {
      const field = fields.find((item) => item.key === rule.field_name && item.supports_regex);
      update({ ...common, kind, field_name: field?.key ?? '', pattern: '' });
    } else {
      update({ ...common, kind, field_name: rule.field_name });
    }
  }

  function withPattern(next: string): ValidationRuleDraft {
    if (rule.kind === 'template') return { ...rule, format_pattern: next };
    return rule.kind === 'regex_match' ? { ...rule, pattern: next } : rule;
  }

  async function run(action: 'generate' | 'test') {
    if (pending) return;
    setPending(action);
    setError('');
    setResult([]);
    setExplanation('');
    try {
      if (action === 'test') {
        const name = rule.name.trim() || 'Draft';
        const testRule = isText
          ? { ...rule, name }
          : {
              kind: 'regex_match' as const,
              name,
              field_name: formatField ?? '',
              pattern: pattern ?? '',
              severity: rule.severity,
              message: rule.message,
              description: null,
            };
        setResult(await testValidationRule(documentType, testRule, examples));
      } else if (documentType && formatField) {
        const generated = await generateValidationRule(
          documentType,
          formatField,
          formatDescription ?? '',
          examples,
        );
        if (generated.pattern) onChange(withPattern(generated.pattern));
        setExplanation(generated.explanation);
        setResult(generated.examples);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not complete the check.');
    } finally {
      setPending(null);
    }
  }

  return (
    <Card className={profilePanelClass}>
      <CardHeader className={profilePanelHeaderClass}>
        <CardTitle role="heading" aria-level={2}>
          Rule editor
        </CardTitle>
        {rule.kind === 'template' && documentType && (
          <p className="text-xs text-gray-600">Check from {DOCUMENT_TYPE_LABELS[documentType]}</p>
        )}
      </CardHeader>
      <CardContent className="grid gap-4 p-4 sm:p-5 @min-[44rem]:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="rule-name">Rule name</Label>
            <Input
              id="rule-name"
              className={`h-10 ${profileInputClass}`}
              value={rule.name}
              maxLength={255}
              disabled={Boolean(pending)}
              onChange={(event) => update({ ...rule, name: event.target.value })}
            />
          </div>
          {(rule.kind === 'required_field' || rule.kind === 'regex_match') && (
            <div className="grid gap-3 sm:grid-cols-2 @min-[44rem]:grid-cols-1 @min-[54rem]:grid-cols-2">
              <div className="grid min-w-0 gap-2">
                <Label htmlFor="rule-kind">Check</Label>
                <Select value={rule.kind} disabled={Boolean(pending)} onValueChange={changeKind}>
                  <SelectTrigger id="rule-kind" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="required_field">Require value</SelectItem>
                    <SelectItem value="regex_match">Match format</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2 min-w-0">
                <Label htmlFor="rule-field">Field to check</Label>
                <Select
                  value={rule.field_name}
                  disabled={Boolean(pending)}
                  onValueChange={(field_name) => update({ ...rule, field_name })}
                >
                  <SelectTrigger id="rule-field" className="w-full">
                    <SelectValue placeholder="Select a field" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectableFields.map((field) => (
                      <SelectItem key={field.key} value={field.key}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="rule-description">Rule description</Label>
            <Textarea
              id="rule-description"
              className={profileInputClass}
              value={rule.description ?? ''}
              rows={3}
              maxLength={1000}
              disabled={Boolean(pending)}
              placeholder={isRegex ? 'Describe the expected format.' : 'Optional'}
              onChange={(event) => update({ ...rule, description: event.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rule-severity">Severity</Label>
            <Select
              value={rule.severity}
              disabled={Boolean(pending)}
              onValueChange={(value: RuleSeverity) => update({ ...rule, severity: value })}
            >
              <SelectTrigger id="rule-severity" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="error">Required</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rule-message">Message when the check fails</Label>
            <Input
              id="rule-message"
              className={`h-10 ${profileInputClass}`}
              value={rule.message ?? ''}
              maxLength={500}
              disabled={Boolean(pending)}
              onChange={(event) => update({ ...rule, message: event.target.value })}
              placeholder="Use the default message"
            />
          </div>
        </div>
        {hasFormat || isText ? (
          <div className="min-w-0 space-y-4 rounded-lg border border-[#E5E5E5] bg-[#F9FAFB] p-3 sm:p-4">
            {isText ? (
              <div className="grid gap-2">
                <Label htmlFor="rule-phrase">
                  <Search className="size-4 text-gray-600" aria-hidden />
                  Required phrase
                </Label>
                <Input
                  id="rule-phrase"
                  className={`h-10 ${profileInputClass}`}
                  value={rule.phrase}
                  maxLength={256}
                  disabled={Boolean(pending)}
                  placeholder="KarbiPol"
                  onChange={(event) => update({ ...rule, phrase: event.target.value })}
                />
                <p className="text-xs text-gray-600">
                  Searches the whole document for this phrase, ignoring case and line breaks.
                </p>
              </div>
            ) : (
              <div className="grid gap-2">
                {rule.kind === 'template' && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">Extra condition</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-600 hover:bg-gray-100"
                        disabled={Boolean(pending)}
                        onClick={() =>
                          update({ ...rule, format_pattern: null, format_description: null })
                        }
                      >
                        Remove condition
                      </Button>
                    </div>
                    <p className="text-xs text-gray-600">
                      Checks the format of {template?.name ?? rule.name} after confirming the field
                      is present.
                    </p>
                    <Label htmlFor="rule-format-description">Expected format</Label>
                    <Textarea
                      id="rule-format-description"
                      className={profileInputClass}
                      value={rule.format_description ?? ''}
                      maxLength={1000}
                      disabled={Boolean(pending)}
                      placeholder="Describe the format to generate a pattern with AI"
                      onChange={(event) =>
                        update({ ...rule, format_description: event.target.value })
                      }
                    />
                  </>
                )}
                <Label htmlFor="rule-pattern" className="font-semibold">
                  <Braces className="size-4 text-gray-600" aria-hidden />
                  Regular expression
                </Label>
                <Textarea
                  id="rule-pattern"
                  className={`min-h-20 font-mono ${profileInputClass}`}
                  value={pattern ?? ''}
                  maxLength={256}
                  rows={3}
                  spellCheck={false}
                  disabled={Boolean(pending)}
                  onChange={(event) => update(withPattern(event.target.value))}
                  placeholder="FV/[0-9]{4}/[0-9]{4}"
                />
                <p className="text-xs text-gray-600">
                  Matches the full value of the selected field.
                </p>
              </div>
            )}
            {hasFormat && (
              <Button
                type="button"
                className={profilePrimaryButtonClass}
                aria-describedby={generationHint ? 'rule-generation-hint' : undefined}
                onClick={() => void run('generate')}
                disabled={Boolean(pending) || Boolean(generationHint)}
              >
                <Sparkles /> {pending === 'generate' ? 'Generating…' : 'Generate with AI'}
              </Button>
            )}
            {hasFormat && generationHint && (
              <p id="rule-generation-hint" className="text-xs text-gray-600">
                {generationHint}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            {explanation && (
              <p role="status" className="text-sm text-gray-700">
                {explanation}
              </p>
            )}
            <RuleTestPanel results={result}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                  <Label htmlFor="rule-good">
                    {isText ? 'Text that should pass' : 'Value that should pass'}
                  </Label>
                  <Textarea
                    id="rule-good"
                    className={`min-h-12 ${profileInputClass}`}
                    value={validExample}
                    maxLength={4096}
                    disabled={Boolean(pending)}
                    onChange={(event) => {
                      setValidExample(event.target.value);
                      setResult([]);
                    }}
                  />
                </div>
                <div className="grid min-w-0 gap-2">
                  <Label htmlFor="rule-bad">
                    {isText ? 'Text that should fail' : 'Value that should fail'}
                  </Label>
                  <Textarea
                    id="rule-bad"
                    className={`min-h-12 ${profileInputClass}`}
                    value={invalidExample}
                    maxLength={4096}
                    disabled={Boolean(pending)}
                    onChange={(event) => {
                      setInvalidExample(event.target.value);
                      setResult([]);
                    }}
                  />
                </div>
              </div>
              {hasFormat && (
                <p className="text-xs text-gray-600">
                  Use fictional examples when generating a pattern with AI.
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                className={`h-10 px-4 ${profileOutlineButtonClass}`}
                onClick={() => void run('test')}
                disabled={
                  Boolean(pending) ||
                  !examples.length ||
                  !(isText ? rule.phrase.trim() : formatField && pattern?.trim())
                }
              >
                {pending === 'test' ? 'Testing…' : 'Run test'}
              </Button>
            </RuleTestPanel>
          </div>
        ) : (
          <div className="self-start rounded-lg border border-[#E5E5E5] bg-[#F9FAFB] p-4 text-sm">
            <p className="font-medium">
              {rule.kind === 'template' ? 'Built-in check' : 'Required field'}
            </p>
            <p className="mt-2 text-gray-600">
              {rule.kind === 'template'
                ? template?.description ||
                  template?.message ||
                  'This rule uses the original check from the catalogue.'
                : 'The check passes when the field contains a value, including an anonymized value.'}
            </p>
            {rule.kind === 'template' && template?.supports_format && (
              <div className="mt-4 space-y-2">
                <Button
                  variant="outline"
                  className={profileOutlineButtonClass}
                  aria-describedby="extra-condition-help"
                  onClick={() => update({ ...rule, format_pattern: '' })}
                >
                  <Braces /> Add an extra condition
                </Button>
                <p id="extra-condition-help" className="text-xs text-gray-600">
                  Check that the value found by this rule has the expected format.
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
