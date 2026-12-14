// Global settings that currently limit what users can do. They are shown behind the "!"
// in the header. Everyone gets them from the analysis options; administrators also get
// the full list (with names) from the admin settings.
import type { AdminSettings } from '@/api/admin';

import {
  STAGE_NAMES,
  aiAnalysisRequired,
  anonymizationRequired,
  unavailableStages,
  type AnalysisAvailability,
} from './analysisOptions.ts';

export type RestrictionGroup = 'stages' | 'required' | 'models' | 'profiles' | 'rules' | 'other';

export type GlobalRestriction = {
  group: RestrictionGroup;
  /** Unique within the group; GENERIC for a summary without names */
  id: string;
  label: string;
  detail?: string;
};

/** Item that only says "some ... are off" because the names are not known. */
export const GENERIC = '*';

export const RESTRICTION_GROUPS: { group: RestrictionGroup; title: string }[] = [
  { group: 'stages', title: 'Turned off' },
  { group: 'required', title: 'Required for every analysis' },
  { group: 'models', title: 'AI models' },
  { group: 'profiles', title: 'Document-type profiles' },
  { group: 'rules', title: 'Validation rules' },
  { group: 'other', title: 'Other' },
];

/**
 * Notices the backend may send with the analysis options (same keys as the admin status).
 * Each one maps to an item of a group.
 */
const NOTICES: Record<string, Omit<GlobalRestriction, 'detail'>> = {
  models_blocked: { group: 'models', id: GENERIC, label: 'Some AI models are disabled' },
  no_ai_models: { group: 'stages', id: 'ai_analysis', label: STAGE_NAMES.ai_analysis },
  profiles_blocked: {
    group: 'profiles',
    id: GENERIC,
    label: 'Some document-type profiles are disabled',
  },
  rules_blocked: { group: 'rules', id: GENERIC, label: 'Some validation rules are disabled' },
  type_detection_off: { group: 'stages', id: 'type_detection', label: STAGE_NAMES.type_detection },
  ai_analysis_off: { group: 'stages', id: 'ai_analysis', label: STAGE_NAMES.ai_analysis },
  strict_rules_off: { group: 'stages', id: 'strict_rules', label: STAGE_NAMES.strict_rules },
  anonymization_off: { group: 'stages', id: 'anonymization', label: STAGE_NAMES.anonymization },
  anonymization_enforced: {
    group: 'required',
    id: 'anonymization',
    label: STAGE_NAMES.anonymization,
  },
  ai_analysis_enforced: { group: 'required', id: 'ai_analysis', label: STAGE_NAMES.ai_analysis },
};

function stageLabel(stage: string) {
  return STAGE_NAMES[stage] ?? stage.replace(/_/g, ' ');
}

/** What every signed-in user can learn from the analysis options. */
export function restrictionsFromOptions(options: AnalysisAvailability): GlobalRestriction[] {
  const items: GlobalRestriction[] = unavailableStages(options).map((stage) => ({
    group: 'stages',
    id: stage,
    label: stageLabel(stage),
  }));
  if (anonymizationRequired(options)) {
    items.push({ group: 'required', id: 'anonymization', label: STAGE_NAMES.anonymization });
  }
  if (aiAnalysisRequired(options)) {
    items.push({ group: 'required', id: 'ai_analysis', label: STAGE_NAMES.ai_analysis });
  }
  for (const notice of options.notices ?? []) {
    items.push(NOTICES[notice] ?? { group: 'other', id: notice, label: notice.replace(/_/g, ' ') });
  }
  return items;
}

/** Full list for administrators, with the names of models, profiles and rules. */
export function restrictionsFromAdminSettings(settings: AdminSettings): GlobalRestriction[] {
  const items: GlobalRestriction[] = [];

  for (const stage of settings.stages) {
    if (!stage.enabled) {
      items.push({ group: 'stages', id: stage.stage, label: stageLabel(stage.stage) });
    } else if (stage.user_skippable && !stage.user_can_skip) {
      items.push({ group: 'required', id: stage.stage, label: stageLabel(stage.stage) });
    }
  }

  for (const model of settings.models) {
    if (!model.enabled) {
      items.push({ group: 'models', id: model.name, label: model.name, detail: 'disabled' });
    } else if (!model.configured) {
      items.push({ group: 'models', id: model.name, label: model.name, detail: 'not configured' });
    }
  }

  for (const profile of settings.global_profiles) {
    if (!profile.is_active) {
      items.push({ group: 'profiles', id: profile.id, label: profile.name, detail: 'disabled' });
      // Its rules are not used anyway, so they are not listed one by one
      continue;
    }
    for (const rule of profile.rules) {
      if (rule.is_active) continue;
      items.push({ group: 'rules', id: rule.id, label: rule.name, detail: profile.name });
    }
  }

  return items;
}

/**
 * Joins the lists without duplicates. Named items (from the admin settings) replace the
 * "some ... are disabled" summary of the same group.
 */
export function mergeRestrictions(...lists: GlobalRestriction[][]): GlobalRestriction[] {
  const byKey = new Map<string, GlobalRestriction>();
  for (const item of lists.flat()) {
    const key = `${item.group}:${item.id}`;
    // The later, more detailed source wins
    byKey.set(key, { ...byKey.get(key), ...item });
  }
  const items = [...byKey.values()];
  const named = new Set(items.filter((item) => item.id !== GENERIC).map((item) => item.group));
  return items.filter((item) => item.id !== GENERIC || !named.has(item.group));
}

/** Restrictions in the order of RESTRICTION_GROUPS, empty groups left out. */
export function groupRestrictions(items: GlobalRestriction[]) {
  return RESTRICTION_GROUPS.map(({ group, title }) => ({
    group,
    title,
    items: items.filter((item) => item.group === group),
  })).filter((entry) => entry.items.length > 0);
}
