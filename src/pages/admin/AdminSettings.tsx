import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronRight,
  Cpu,
  EyeOff,
  Gavel,
  History,
  ListChecks,
  Lock,
  ScanSearch,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

import {
  ADMIN_QUERY,
  AdminApiError,
  adminKeys,
  getSettings,
  setDefaultModel,
  setGlobalProfileActive,
  setGlobalRuleActive,
  setModelEnabled,
  updateStage,
  type AiModel,
  type AnalysisStage,
  type GlobalProfile,
  type GlobalRule,
  type Stage,
} from '@/api/admin';
import {
  ANALYSIS_OPTIONS_QUERY,
  DOCUMENT_TYPE_LABELS,
  fetchAnalysisOptions,
} from '@/api/documents-wrapper';
import { DocumentType } from '@/api/generated/model/documentType';
import { ChangeHistoryList } from '@/features/admin/ChangeHistoryList';
import { CollapsibleSection } from '@/features/admin/CollapsibleSection';
import { ConfirmDialog } from '@/features/admin/ConfirmDialog';
import {
  ErrorNote,
  IconBox,
  PageHeader,
  Panel,
  Pill,
  TableMessage,
  Toggle,
} from '@/features/admin/AdminUi';
import {
  SEVERITY_TONE,
  STAGE_DESCRIPTIONS,
  STAGE_LABELS,
  formatDay,
  mergeModels,
} from '@/features/admin/adminFormat';
import { COST_LABELS, QUALITY_LABELS, SPEED_LABELS } from '@/lib/analysisOptions';

/** Built-in profiles offered in the analysis, in the same order as there. */
const BUILT_IN_TYPES = Object.values(DocumentType).filter((type) => type !== 'unknown');

const STAGE_ICONS: Record<AnalysisStage, LucideIcon> = {
  anonymization: EyeOff,
  ai_analysis: Sparkles,
  strict_rules: Gavel,
  type_detection: ScanSearch,
};

const LEVEL_TONE = {
  low: 'green',
  fast: 'green',
  best: 'green',
  medium: 'gray',
  good: 'gray',
  high: 'amber',
  slow: 'amber',
  basic: 'amber',
} as const;

type RuleChange = { item: GlobalProfile; rule: GlobalRule; active: boolean };

/** Rule change waiting for a confirmation because other rules change with it. */
type PendingRule = RuleChange & { related: { id?: string; name: string }[] };

function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'Could not save the change.';
}

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: adminKeys.settings, queryFn: getSettings });
  // Same lists the user sees when starting an analysis
  const analysisOptions = useQuery({
    queryKey: ANALYSIS_OPTIONS_QUERY,
    queryFn: fetchAnalysisOptions,
  });
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [replace, setReplace] = useState<{
    profile: GlobalProfile;
    conflicting: { id: string; name: string };
  } | null>(null);
  const [pendingRule, setPendingRule] = useState<PendingRule | null>(null);

  /** Reloads the settings; users get the new flags with their next analysis options. */
  async function reload() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY }),
      queryClient.invalidateQueries({ queryKey: ANALYSIS_OPTIONS_QUERY }),
    ]);
  }

  async function saved() {
    setError(null);
    await reload();
  }

  const data = settings.data;

  const model = useMutation({
    mutationFn: ({ name, enabled }: { name: string; enabled: boolean }) =>
      setModelEnabled(name, enabled),
    onSuccess: saved,
    onError: (err) => setError(errorText(err)),
  });
  const defaultModel = useMutation({
    mutationFn: setDefaultModel,
    onSuccess: saved,
    onError: (err) => setError(errorText(err)),
  });
  const stage = useMutation({
    mutationFn: ({
      stage: name,
      changes,
    }: {
      stage: AnalysisStage;
      changes: { enabled: boolean };
    }) => updateStage(name, changes),
    onSuccess: saved,
    onError: (err) => setError(errorText(err)),
  });
  const profile = useMutation({
    mutationFn: ({
      item,
      active,
      replaceOther,
    }: {
      item: GlobalProfile;
      active: boolean;
      replaceOther: boolean;
    }) => setGlobalProfileActive(item.id, active, replaceOther),
    onSuccess: async () => {
      setReplace(null);
      await saved();
    },
    onError: (err, { item, replaceOther }) => {
      const conflicting = err instanceof AdminApiError ? err.body.conflicting_profile : null;
      if (!replaceOther && conflicting) {
        setReplace({ profile: item, conflicting: conflicting as { id: string; name: string } });
        return;
      }
      setReplace(null);
      setError(errorText(err));
    },
  });

  // One row per built-in profile from the analysis, matched with its global profile
  const builtIn = BUILT_IN_TYPES.map((type) => ({
    type,
    label: DOCUMENT_TYPE_LABELS[type] ?? type,
    item:
      data?.global_profiles.find((p) => p.document_type === type && p.is_active) ??
      data?.global_profiles.find((p) => p.document_type === type) ??
      null,
  }));
  // The switch "all profiles" works on the rows shown here, one profile per document type
  const shownProfiles = builtIn.flatMap(({ item }) => (item ? [item] : []));
  const activeProfiles = shownProfiles.filter((item) => item.is_active).length;
  const allProfilesOn = shownProfiles.length > 0 && activeProfiles === shownProfiles.length;

  const bulk = useMutation({
    mutationFn: async (active: boolean) => {
      for (const item of shownProfiles.filter((p) => p.is_active !== active)) {
        await setGlobalProfileActive(item.id, active, active);
      }
    },
    onSuccess: saved,
    onError: async (err) => {
      // Some profiles may have changed before the error: show what is saved now
      setError(errorText(err));
      await reload();
    },
  });

  const ruleToggle = useMutation({
    mutationFn: ({ item, rule, active, force }: RuleChange & { force: boolean }) =>
      setGlobalRuleActive(item.id, rule.id, active, force),
    onSuccess: async () => {
      setPendingRule(null);
      await saved();
    },
    onError: (err, { item, rule, active, force }) => {
      // Rules that depend on each other are switched together after a confirmation
      const related =
        !force && err instanceof AdminApiError && err.status === 409
          ? ((err.body.dependents ?? err.body.dependencies) as PendingRule['related'] | undefined)
          : undefined;
      if (related?.length) {
        setPendingRule({ item, rule, active, related });
        return;
      }
      setPendingRule(null);
      setError(errorText(err));
    },
  });

  function toggleExpanded(id: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  const busy =
    model.isPending ||
    defaultModel.isPending ||
    stage.isPending ||
    profile.isPending ||
    bulk.isPending ||
    ruleToggle.isPending;

  const models = useMemo<AiModel[]>(
    () =>
      mergeModels(
        data?.models ?? [],
        analysisOptions.data?.ai_models ?? [],
        data?.default_model ?? null,
      ),
    [data, analysisOptions.data],
  );

  const availableModels = models.filter((item) => item.available).length;
  const enabledStages = data?.stages.filter((item) => item.enabled).length ?? 0;

  function modelMeta(item: AiModel) {
    if (!item.configured) return 'Not configured on Azure (AZURE_OPENAI_MODELS)';
    if (!item.enabled) return 'Disabled · hidden from all users';
    return [
      item.cost ? COST_LABELS[item.cost] : null,
      item.quality ? QUALITY_LABELS[item.quality].toLowerCase() : null,
      `used in ${item.usage_count} analyses`,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  function renderStage(item: Stage) {
    const label = STAGE_LABELS[item.stage];
    return (
      <li key={item.stage} className={`px-4 py-3.5 sm:px-5 ${item.enabled ? '' : 'bg-[#FAFAFA]'}`}>
        <div className="flex items-start gap-3">
          <IconBox icon={STAGE_ICONS[item.stage]} />
          <div className={`min-w-0 flex-1 ${item.enabled ? '' : 'opacity-60'}`}>
            <p className="font-medium text-gray-900">{label}</p>
            <p className="text-xs text-gray-600">{STAGE_DESCRIPTIONS[item.stage]}</p>
          </div>
          <Toggle
            checked={item.enabled}
            label={`${item.enabled ? 'Turn off' : 'Turn on'} ${label}`}
            disabled={busy || (item.enabled && !item.can_disable)}
            onChange={(enabled) => stage.mutate({ stage: item.stage, changes: { enabled } })}
          />
        </div>
      </li>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Global settings"
        description="Models, analysis stages and global profiles. Changes are saved immediately and apply to all users."
      />

      {error && <ErrorNote>{error}</ErrorNote>}
      {settings.error && <ErrorNote>{settings.error.message}</ErrorNote>}
      {!data && !settings.error && <TableMessage>Loading settings…</TableMessage>}

      {data && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="space-y-4">
            <Panel
              title="AI models"
              meta={`${availableModels} of ${models.length} available · default: ${data.default_model ?? '—'}`}
              footer={
                <span className="flex items-center gap-1.5">
                  <Lock className="size-3" aria-hidden /> The default model cannot be disabled. Set
                  another default first.
                </span>
              }
            >
              <ul className="divide-y divide-[#F0F0F0]">
                {models.map((item) => (
                  <li
                    key={item.name}
                    className={`flex items-start gap-3 px-4 py-3.5 sm:px-5 ${
                      !item.configured ? 'bg-amber-50' : item.available ? '' : 'bg-[#FAFAFA]'
                    }`}
                  >
                    <IconBox icon={Cpu} />
                    <div
                      className={`min-w-0 flex-1 ${item.available || !item.configured ? '' : 'opacity-60'}`}
                    >
                      <p className="flex flex-wrap items-center gap-1.5 font-medium text-gray-900">
                        {item.name}
                        {item.is_default && <Pill>default</Pill>}
                        {!item.configured && <Pill tone="amber">not configured</Pill>}
                      </p>
                      <p
                        className={`text-xs ${item.configured ? 'text-gray-600' : 'text-amber-800'}`}
                      >
                        {modelMeta(item)}
                      </p>
                      {(item.available || !item.configured) && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {item.recommended && <Pill tone="green">Recommended</Pill>}
                          {item.cost && (
                            <Pill tone={LEVEL_TONE[item.cost]}>{COST_LABELS[item.cost]}</Pill>
                          )}
                          {item.speed && (
                            <Pill tone={LEVEL_TONE[item.speed]}>{SPEED_LABELS[item.speed]}</Pill>
                          )}
                          {item.quality && (
                            <Pill tone={LEVEL_TONE[item.quality]}>
                              {QUALITY_LABELS[item.quality]}
                            </Pill>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.available && !item.is_default && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => defaultModel.mutate(item.name)}
                          className="cursor-pointer text-xs text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Make default
                        </button>
                      )}
                      <Toggle
                        checked={item.enabled}
                        label={`${item.enabled ? 'Disable' : 'Enable'} ${item.name}`}
                        disabled={busy || item.is_default || (!item.configured && !item.enabled)}
                        onChange={(enabled) => model.mutate({ name: item.name, enabled })}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel
              title="Analysis stages"
              meta={`pipeline order · ${enabledStages} of ${data.stages.length} enabled`}
            >
              <ul className="divide-y divide-[#F0F0F0]">{data.stages.map(renderStage)}</ul>
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel
              title="Global profiles"
              meta={
                <span className="flex items-center gap-2">
                  {activeProfiles} of {shownProfiles.length} enabled
                  <Toggle
                    checked={allProfilesOn}
                    label={allProfilesOn ? 'Disable all profiles' : 'Enable all profiles'}
                    disabled={busy || shownProfiles.length === 0}
                    onChange={(active) => bulk.mutate(active)}
                  />
                </span>
              }
              footer="Built-in profiles offered in the analysis. Open a profile to see its rules and turn single rules on or off. Only one profile per document type can be enabled."
            >
              <ul className="divide-y divide-[#F0F0F0]">
                {builtIn.map(({ type, label, item }) => {
                  const open = !!item && expanded.has(item.id);
                  return (
                    <li key={type} className={item?.is_active ? '' : 'bg-[#FAFAFA]'}>
                      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                        <IconBox icon={ListChecks} />
                        <button
                          type="button"
                          disabled={!item}
                          aria-expanded={open}
                          onClick={() => item && toggleExpanded(item.id)}
                          className={`min-w-0 flex-1 cursor-pointer text-left disabled:cursor-default ${item?.is_active ? '' : 'opacity-60'}`}
                        >
                          <span className="flex items-center gap-1.5 font-medium text-gray-900 hover:underline">
                            {item &&
                              (open ? (
                                <ChevronDown className="size-4 text-gray-500" aria-hidden />
                              ) : (
                                <ChevronRight className="size-4 text-gray-500" aria-hidden />
                              ))}
                            {label}
                          </span>
                          <span className="block text-xs text-gray-600">
                            {!item
                              ? 'No global profile in the database. Run the migrations.'
                              : `${
                                  item.active_rule_count === item.rule_count
                                    ? `${item.rule_count} rules`
                                    : `${item.active_rule_count} of ${item.rule_count} rules on`
                                } · ${
                                  item.is_active || !item.last_changed_at
                                    ? `used in ${item.usage_count} analyses`
                                    : `disabled since ${formatDay(item.last_changed_at)}`
                                }`}
                          </span>
                        </button>
                        {item ? (
                          <Toggle
                            checked={item.is_active}
                            label={`${item.is_active ? 'Disable' : 'Enable'} ${label}`}
                            disabled={busy}
                            onChange={(active) =>
                              profile.mutate({ item, active, replaceOther: false })
                            }
                          />
                        ) : (
                          <Pill>missing</Pill>
                        )}
                      </div>
                      {item && open && (
                        <ul className="divide-y divide-[#F0F0F0] border-t border-[#F0F0F0] bg-white">
                          {!item.is_active && (
                            <li className="py-2.5 pr-4 pl-16 text-xs text-gray-600 sm:pr-5">
                              This profile is disabled, so its rules are not used until it is
                              enabled again.
                            </li>
                          )}
                          {[...item.rules]
                            .sort((a, b) => a.order - b.order)
                            .map((r) => (
                              <li
                                key={r.id}
                                className="flex items-center gap-3 py-2.5 pr-4 pl-16 sm:pr-5"
                              >
                                <div
                                  className={`min-w-0 flex-1 ${r.is_active ? '' : 'opacity-60'}`}
                                >
                                  <p className="text-sm text-gray-900">{r.name}</p>
                                  {r.description && (
                                    <p className="mt-0.5 text-xs text-gray-600">{r.description}</p>
                                  )}
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <Pill tone={SEVERITY_TONE[r.severity] ?? 'gray'}>
                                      {r.severity}
                                    </Pill>
                                    {r.field_name && (
                                      <span className="font-mono text-[11px] text-gray-500">
                                        {r.field_name}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <Toggle
                                  checked={r.is_active}
                                  label={`${r.is_active ? 'Disable' : 'Enable'} ${r.name}`}
                                  disabled={busy || !item.is_active}
                                  onChange={(active) =>
                                    ruleToggle.mutate({ item, rule: r, active, force: false })
                                  }
                                />
                              </li>
                            ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>
        </div>
      )}

      <CollapsibleSection title="Global changes history" icon={History}>
        <ChangeHistoryList />
      </CollapsibleSection>

      <ConfirmDialog
        open={replace !== null}
        title="Replace the enabled profile?"
        description={
          <p>
            “{replace?.conflicting.name}” is enabled for the same document type. Enabling “
            {replace?.profile.name}” turns it off.
          </p>
        }
        confirmLabel="Replace"
        busy={profile.isPending}
        onClose={() => setReplace(null)}
        onConfirm={() =>
          replace && profile.mutate({ item: replace.profile, active: true, replaceOther: true })
        }
      />
      <ConfirmDialog
        open={pendingRule !== null}
        title={
          pendingRule?.active ? 'Turn on the required rules too?' : 'Turn off dependent rules too?'
        }
        description={
          <>
            <p>
              {pendingRule?.active
                ? `“${pendingRule.rule.name}” needs rules that are turned off:`
                : `Other rules depend on “${pendingRule?.rule.name}”:`}
            </p>
            <ul className="mt-2 list-disc pl-5">
              {pendingRule?.related.map((entry) => (
                <li key={entry.id ?? entry.name}>{entry.name}</li>
              ))}
            </ul>
          </>
        }
        confirmLabel={pendingRule?.active ? 'Turn all on' : 'Turn all off'}
        busy={ruleToggle.isPending}
        onClose={() => setPendingRule(null)}
        onConfirm={() => pendingRule && ruleToggle.mutate({ ...pendingRule, force: true })}
      />
    </div>
  );
}
