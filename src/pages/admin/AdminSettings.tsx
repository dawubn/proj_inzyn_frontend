import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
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
  setModelEnabled,
  updateStage,
  type AiModel,
  type AnalysisStage,
  type GlobalProfile,
  type Stage,
} from '@/api/admin';
import { ChangeHistoryList } from '@/features/admin/ChangeHistoryList';
import { CollapsibleSection } from '@/features/admin/CollapsibleSection';
import { ConfirmDialog } from '@/features/admin/ConfirmDialog';
import { GlobalProfileSheet } from '@/features/admin/GlobalProfileSheet';
import { ErrorNote, PageHeader, Panel, Pill, TableMessage, Toggle } from '@/features/admin/AdminUi';
import {
  PIPELINE_LABELS,
  STAGE_DESCRIPTIONS,
  STAGE_LABELS,
  formatDay,
} from '@/features/admin/adminFormat';
import { COST_LABELS, QUALITY_LABELS, SPEED_LABELS } from '@/lib/analysisOptions';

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

const PIPELINE_TONE = {
  always_on: 'gray',
  on: 'green',
  user_choice: 'sky',
  skipped: 'gray',
} as const;

const PIPELINE_TEXT = {
  always_on: 'always on',
  on: 'on',
  user_choice: 'user choice',
  skipped: 'skipped',
} as const;

function IconBox({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#E5E5E5] bg-[#FAFAFA]">
      <Icon className="size-4 text-gray-600" aria-hidden />
    </div>
  );
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'Could not save the change.';
}

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: adminKeys.settings, queryFn: getSettings });
  const [error, setError] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [replace, setReplace] = useState<{
    profile: GlobalProfile;
    conflicting: { id: string; name: string };
  } | null>(null);

  async function saved() {
    setError(null);
    await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY });
    // Users get the new models and stage flags with their next analysis settings
    await queryClient.invalidateQueries({ queryKey: ['analysis-options'] });
  }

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
      changes: { enabled?: boolean; user_can_skip?: boolean };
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
      setError(errorText(err));
    },
  });

  const data = settings.data;
  const busy = model.isPending || defaultModel.isPending || stage.isPending || profile.isPending;
  const enabledModels = data?.models.filter((item) => item.available).length ?? 0;
  const enabledStages = data?.stages.filter((item) => item.enabled).length ?? 0;
  const previewProfile = data?.global_profiles.find((item) => item.id === previewId) ?? null;

  function modelMeta(item: AiModel) {
    const parts = [
      item.cost ? COST_LABELS[item.cost] : null,
      item.quality ? QUALITY_LABELS[item.quality].toLowerCase() : null,
      `used in ${item.usage_count} analyses`,
    ].filter(Boolean);
    if (!item.configured) return 'Not configured on Azure (AZURE_OPENAI_MODELS)';
    if (!item.enabled) return 'Disabled · hidden from all users';
    return parts.join(' · ');
  }

  function renderStage(item: Stage) {
    return (
      <li key={item.stage} className={`px-4 py-3.5 sm:px-5 ${item.enabled ? '' : 'bg-[#FAFAFA]'}`}>
        <div className="flex items-start gap-3">
          <IconBox icon={STAGE_ICONS[item.stage]} />
          <div className={`min-w-0 flex-1 ${item.enabled ? '' : 'opacity-60'}`}>
            <p className="font-medium text-gray-900">{STAGE_LABELS[item.stage]}</p>
            <p className="text-xs text-gray-600">{STAGE_DESCRIPTIONS[item.stage]}</p>
          </div>
          {item.can_disable ? (
            <Toggle
              checked={item.enabled}
              label={`${item.enabled ? 'Turn off' : 'Turn on'} ${STAGE_LABELS[item.stage]}`}
              disabled={busy}
              onChange={(enabled) => stage.mutate({ stage: item.stage, changes: { enabled } })}
            />
          ) : (
            <span title="Cannot be turned off for everyone">
              <Pill>always on</Pill>
            </span>
          )}
        </div>
        {item.user_skippable && item.enabled && (
          <label className="mt-2.5 ml-12 flex cursor-pointer items-center gap-2 text-xs text-gray-700">
            <input
              type="checkbox"
              checked={item.user_can_skip}
              disabled={busy}
              onChange={(event) =>
                stage.mutate({
                  stage: item.stage,
                  changes: { user_can_skip: event.target.checked },
                })
              }
              className="size-4 cursor-pointer accent-[#171717]"
            />
            Users may turn it off in their analysis settings
          </label>
        )}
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
              meta={`${enabledModels} of ${data.models.length} enabled · default: ${data.default_model ?? '—'}`}
              footer={
                <span className="flex items-center gap-1.5">
                  <Lock className="size-3" aria-hidden /> The default model cannot be disabled. Set
                  another default first.
                </span>
              }
            >
              <ul className="divide-y divide-[#F0F0F0]">
                {data.models.map((item) => (
                  <li
                    key={item.name}
                    className={`flex items-start gap-3 px-4 py-3.5 sm:px-5 ${item.available ? '' : 'bg-[#FAFAFA]'}`}
                  >
                    <IconBox icon={Cpu} />
                    <div className={`min-w-0 flex-1 ${item.available ? '' : 'opacity-60'}`}>
                      <p className="flex flex-wrap items-center gap-1.5 font-medium text-gray-900">
                        {item.name}
                        {item.is_default && <Pill>default</Pill>}
                      </p>
                      <p className="text-xs text-gray-600">{modelMeta(item)}</p>
                      {item.available && (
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
              title="Global profiles & rules"
              meta={
                <span className="flex items-center gap-1">
                  <Lock className="size-3" aria-hidden /> contents read-only
                </span>
              }
              footer="Open a profile to preview its rules and turn single rules on or off. Only one profile per document type can be enabled."
            >
              {data.global_profiles.length === 0 ? (
                <TableMessage>No global profiles. Run the database migrations.</TableMessage>
              ) : (
                <ul className="divide-y divide-[#F0F0F0]">
                  {data.global_profiles.map((item) => (
                    <li
                      key={item.id}
                      className={`flex items-center gap-3 px-4 py-3.5 sm:px-5 ${item.is_active ? '' : 'bg-[#FAFAFA]'}`}
                    >
                      <IconBox icon={ListChecks} />
                      <button
                        type="button"
                        onClick={() => setPreviewId(item.id)}
                        className={`min-w-0 flex-1 cursor-pointer text-left ${item.is_active ? '' : 'opacity-60'}`}
                      >
                        <span className="block font-medium text-gray-900 hover:underline">
                          {item.name}
                        </span>
                        <span className="block text-xs text-gray-600">
                          {item.active_rule_count === item.rule_count
                            ? `${item.rule_count} rules`
                            : `${item.active_rule_count} of ${item.rule_count} rules on`}
                          {' · '}
                          {item.is_active || !item.last_changed_at
                            ? `used in ${item.usage_count} analyses`
                            : `disabled since ${formatDay(item.last_changed_at).replace(/\//g, '.')}`}
                        </span>
                      </button>
                      <Toggle
                        checked={item.is_active}
                        label={`${item.is_active ? 'Disable' : 'Enable'} ${item.name}`}
                        disabled={busy}
                        onChange={(active) => profile.mutate({ item, active, replaceOther: false })}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel
              title="Effective pipeline"
              meta="what users get now"
              footer="Skipped stages stay visible in the analysis as “skipped” and do not block later stages."
            >
              <ol className="space-y-2 px-4 py-3 text-sm sm:px-5">
                {data.effective_pipeline.map((step, index) => (
                  <li key={step.key} className="flex items-center justify-between">
                    <span className={step.status === 'skipped' ? 'text-gray-400' : ''}>
                      {index + 1} · {PIPELINE_LABELS[step.key] ?? step.key}
                    </span>
                    <Pill tone={PIPELINE_TONE[step.status]}>{PIPELINE_TEXT[step.status]}</Pill>
                  </li>
                ))}
              </ol>
            </Panel>
          </div>
        </div>
      )}

      <CollapsibleSection title="Global changes history" icon={History}>
        <ChangeHistoryList />
      </CollapsibleSection>

      <GlobalProfileSheet profile={previewProfile} onClose={() => setPreviewId(null)} />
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
    </div>
  );
}
