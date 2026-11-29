import { useId, useState } from 'react';
import { Plus, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react';

import {
  generateDocumentRule,
  testValidationRule,
  type DocumentCheck,
  type DocumentClause,
  type DocumentRule,
  type RedactedDataType,
  type RuleExample,
  type RuleExampleResult,
  type RuleSeverity,
} from '@/api/validationProfiles';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
import { cn } from '@/lib/utils';
import RuleTestPanel from './RuleTestPanel';
import { documentRuleIsComplete, emptyCheck, MAX_CHECKS } from './documentRuleDraft';
import {
  profileInputClass,
  profileOutlineButtonClass,
  profilePanelClass,
  profilePanelHeaderClass,
  profilePrimaryButtonClass,
} from './profileStyles';

const exampleKinds = ['pass', 'fail'] as const;

const redactedDataTypes: Record<RedactedDataType, string> = {
  date: 'Date',
  person: 'Name',
  email: 'Email address',
  phone: 'Phone number',
  address: 'Address',
  identifier: 'Identifier',
  signature: 'Signature',
};

function ClauseEditor({
  label,
  clause,
  onChange,
  disabled,
}: {
  label: string;
  clause: DocumentClause;
  onChange: (clause: DocumentClause) => void;
  disabled: boolean;
}) {
  const fieldId = useId();

  function updateCheck(index: number, changes: Partial<DocumentCheck>) {
    onChange({
      ...clause,
      checks: clause.checks.map((check, current) =>
        current === index ? { ...check, ...changes } : check,
      ),
    });
  }

  return (
    <fieldset className="min-w-0 space-y-3 rounded-lg border border-gray-200 bg-[#F9FAFB] p-3">
      <legend className="px-1 font-semibold">{label}</legend>
      <Select
        value={clause.mode}
        disabled={disabled}
        onValueChange={(mode: DocumentClause['mode']) => onChange({ ...clause, mode })}
      >
        <SelectTrigger aria-label={`${label} combination`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Match all conditions</SelectItem>
          <SelectItem value="any">Match any condition</SelectItem>
        </SelectContent>
      </Select>
      {clause.checks.map((check, index) => (
        <div key={index} className="space-y-2 rounded-lg border border-gray-200 bg-white p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={check.present ? 'present' : 'absent'}
              disabled={disabled}
              onValueChange={(value) => updateCheck(index, { present: value === 'present' })}
            >
              <SelectTrigger aria-label={`${label} condition ${index + 1} requirement`} size="sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="present">Contains</SelectItem>
                <SelectItem value="absent">Does not contain</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={check.kind}
              disabled={disabled}
              onValueChange={(kind: DocumentCheck['kind']) => updateCheck(index, { kind })}
            >
              <SelectTrigger aria-label={`${label} condition ${index + 1} type`} size="sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="phrase">Phrase</SelectItem>
                <SelectItem value="regex">Regular expression</SelectItem>
              </SelectContent>
            </Select>
            {clause.checks.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto text-gray-600 hover:bg-red-50 hover:text-red-700"
                aria-label={`Remove ${label.toLowerCase()} condition ${index + 1}`}
                disabled={disabled}
                onClick={() =>
                  onChange({
                    ...clause,
                    checks: clause.checks.filter((_, current) => current !== index),
                  })
                }
              >
                <Trash2 />
              </Button>
            )}
          </div>
          <Input
            aria-label={`${label} condition ${index + 1} value`}
            className={cn('h-9', profileInputClass, check.kind === 'regex' && 'font-mono')}
            value={check.value}
            maxLength={256}
            spellCheck={check.kind === 'phrase'}
            disabled={disabled}
            placeholder={check.kind === 'regex' ? 'FV/[0-9]{4}/[0-9]{4}' : undefined}
            onChange={(event) => updateCheck(index, { value: event.target.value })}
          />
          <Accordion type="single" collapsible>
            <AccordionItem value="search-and-masking">
              <AccordionTrigger className="cursor-pointer items-center px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 hover:no-underline focus-visible:ring-gray-300">
                Search and masking
              </AccordionTrigger>
              <AccordionContent className="grid h-auto gap-2 px-2 pt-2 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor={`${fieldId}-${index}-line`}>Line starts with (optional)</Label>
                  <Input
                    id={`${fieldId}-${index}-line`}
                    className={`h-9 ${profileInputClass}`}
                    value={check.line_label ?? ''}
                    maxLength={120}
                    disabled={disabled}
                    placeholder="e.g. Nr umowy"
                    onChange={(event) =>
                      updateCheck(index, { line_label: event.target.value || null })
                    }
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor={`${fieldId}-${index}-data-type`}>Data that may be masked</Label>
                  <Select
                    value={check.redacted_data_type ?? 'any'}
                    disabled={disabled}
                    onValueChange={(value: RedactedDataType | 'any') =>
                      updateCheck(index, { redacted_data_type: value === 'any' ? null : value })
                    }
                  >
                    <SelectTrigger id={`${fieldId}-${index}-data-type`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any masked data</SelectItem>
                      {Object.entries(redactedDataTypes).map(([value, name]) => (
                        <SelectItem key={value} value={value}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className={profileOutlineButtonClass}
        disabled={disabled || clause.checks.length >= MAX_CHECKS}
        onClick={() => onChange({ ...clause, checks: [...clause.checks, emptyCheck()] })}
      >
        <Plus /> Add condition
      </Button>
    </fieldset>
  );
}

export default function DocumentRuleEditor({
  rule,
  canGenerate,
  onChange,
}: {
  rule: DocumentRule;
  canGenerate: boolean;
  onChange: (rule: DocumentRule) => void;
}) {
  const [sampleTexts, setSampleTexts] = useState({ pass: '', fail: '' });
  const [pending, setPending] = useState<'generate' | 'test' | null>(null);
  const [results, setResults] = useState<RuleExampleResult[]>([]);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');
  const examples: RuleExample[] = exampleKinds.flatMap((expected) =>
    sampleTexts[expected].trim() ? [{ expected, value: sampleTexts[expected] }] : [],
  );

  function update(changes: Partial<DocumentRule>) {
    setResults([]);
    setExplanation('');
    setError('');
    onChange({ ...rule, ...changes });
  }

  async function run(action: 'generate' | 'test') {
    if (pending) return;
    setPending(action);
    setError('');
    setExplanation('');
    setResults([]);
    try {
      if (action === 'test') {
        setResults(
          await testValidationRule(null, { ...rule, name: rule.name.trim() || 'Draft' }, examples),
        );
      } else {
        const generated = await generateDocumentRule(rule.description ?? '', examples);
        setExplanation(generated.explanation);
        if (generated.rule) {
          const nextRule = {
            ...generated.rule,
            name: rule.name.trim() || generated.rule.name,
            severity: rule.severity,
            message: rule.message?.trim() || generated.rule.message,
            when: rule.when,
          };
          onChange(nextRule);
          setResults(
            nextRule.when && examples.length
              ? await testValidationRule(null, nextRule, examples)
              : generated.examples,
          );
        }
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
          Custom document rule
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5 p-4 sm:p-5 @min-[36rem]:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="custom-rule-name">Rule name</Label>
            <Input
              id="custom-rule-name"
              className={`h-10 ${profileInputClass}`}
              value={rule.name}
              maxLength={255}
              disabled={Boolean(pending)}
              onChange={(event) => update({ name: event.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="custom-rule-severity">Severity</Label>
            <Select
              value={rule.severity}
              disabled={Boolean(pending)}
              onValueChange={(severity: RuleSeverity) => update({ severity })}
            >
              <SelectTrigger id="custom-rule-severity" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="error">Required</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="info">Information</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="custom-rule-message">Message when the check fails</Label>
            <Input
              id="custom-rule-message"
              className={`h-10 ${profileInputClass}`}
              value={rule.message ?? ''}
              maxLength={500}
              disabled={Boolean(pending)}
              onChange={(event) => update({ message: event.target.value })}
            />
          </div>
        </div>
        <div className="grid min-w-0 content-start gap-2">
          <Label htmlFor="custom-rule-description">Describe the rule</Label>
          <Textarea
            id="custom-rule-description"
            className={cn('min-h-24', profileInputClass)}
            value={rule.description ?? ''}
            maxLength={1000}
            disabled={Boolean(pending)}
            placeholder="Require an invoice number in the format FV/YYYY/NNNN."
            onChange={(event) => update({ description: event.target.value })}
          />
          <Button
            type="button"
            className={cn('justify-self-start', profilePrimaryButtonClass)}
            disabled={
              !canGenerate || Boolean(pending) || (rule.description?.trim().length ?? 0) < 3
            }
            onClick={() => void run('generate')}
          >
            <Sparkles /> {pending === 'generate' ? 'Generating…' : 'Generate with AI'}
          </Button>
          {!canGenerate && (
            <p className="text-xs text-gray-600">AI generation is unavailable on this server.</p>
          )}
          {explanation && (
            <p role="status" className="text-sm text-gray-700">
              {explanation}
            </p>
          )}
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 @min-[36rem]:col-span-2"
          >
            {error}
          </p>
        )}
        <Accordion
          type="single"
          collapsible
          className="min-w-0 border-t border-gray-200 @min-[36rem]:col-span-2"
        >
          <AccordionItem value="rule-conditions">
            <AccordionTrigger className="cursor-pointer items-center text-gray-700 hover:bg-gray-100 hover:no-underline focus-visible:ring-gray-300">
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="size-4" aria-hidden />
                Rule conditions
              </span>
            </AccordionTrigger>
            <AccordionContent className="h-auto max-h-[min(55dvh,28rem)] space-y-3 overflow-y-auto pt-2 pr-2">
              {rule.when && (
                <>
                  <ClauseEditor
                    label="Apply when"
                    clause={rule.when}
                    disabled={Boolean(pending)}
                    onChange={(when) => update({ when })}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className={profileOutlineButtonClass}
                    disabled={Boolean(pending)}
                    onClick={() => update({ when: null })}
                  >
                    <Trash2 /> Apply to all documents
                  </Button>
                </>
              )}
              <ClauseEditor
                label="Document must satisfy"
                clause={rule.assertion}
                disabled={Boolean(pending)}
                onChange={(assertion) => update({ assertion })}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <RuleTestPanel className="@min-[36rem]:col-span-2" results={results}>
          <div className="grid gap-3 sm:grid-cols-2">
            {exampleKinds.map((expected) => (
              <div key={expected} className="grid min-w-0 gap-2">
                <Label htmlFor={`custom-example-${expected}`}>
                  {`Text that should ${expected}`}
                </Label>
                <Textarea
                  id={`custom-example-${expected}`}
                  className={profileInputClass}
                  maxLength={4096}
                  disabled={Boolean(pending)}
                  value={sampleTexts[expected]}
                  onChange={(event) => {
                    setSampleTexts({ ...sampleTexts, [expected]: event.target.value });
                    setResults([]);
                  }}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-600">
            Use fictional examples when generating a rule with AI.
          </p>
          <Button
            type="button"
            variant="outline"
            className={profileOutlineButtonClass}
            disabled={Boolean(pending) || !examples.length || !documentRuleIsComplete(rule)}
            onClick={() => void run('test')}
          >
            {pending === 'test' ? 'Testing…' : 'Run test'}
          </Button>
        </RuleTestPanel>
      </CardContent>
    </Card>
  );
}
