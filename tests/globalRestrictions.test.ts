import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { AdminSettings } from '../src/api/admin.ts';
import type { AnalysisAvailability } from '../src/lib/analysisOptions.ts';
import {
  GENERIC,
  groupRestrictions,
  mergeRestrictions,
  restrictionsFromAdminSettings,
  restrictionsFromOptions,
} from '../src/lib/globalRestrictions.ts';

const options: AnalysisAvailability = {
  redaction_categories: ['person'],
  ai_analysis_available: true,
  ai_models: [{ name: 'gpt-4.1' }] as AnalysisAvailability['ai_models'],
  default_ai_model: 'gpt-4.1',
};

const ids = (items: { group: string; id: string }[]) => items.map((i) => `${i.group}:${i.id}`);

test('nothing is shown when every global setting allows everything', () => {
  assert.deepEqual(restrictionsFromOptions(options), []);
});

test('stages turned off and stages required by the administrator are listed', () => {
  const items = restrictionsFromOptions({
    ...options,
    disabled_stages: ['type_detection'],
    anonymization_can_be_disabled: false,
  });
  assert.deepEqual(ids(items), ['stages:type_detection', 'required:anonymization']);
});

test('notices from the server cover models, profiles and rules', () => {
  const items = restrictionsFromOptions({
    ...options,
    notices: ['models_blocked', 'profiles_blocked', 'rules_blocked', 'something_new'],
  });
  assert.deepEqual(ids(items), [
    `models:${GENERIC}`,
    `profiles:${GENERIC}`,
    `rules:${GENERIC}`,
    'other:something_new',
  ]);
});

const rule = (id: string, is_active: boolean) => ({
  id,
  name: `Rule ${id}`,
  description: null,
  rule_type: 'required_field',
  field_name: null,
  severity: 'error' as const,
  is_active,
  order: 0,
});

const profile = (id: string, is_active: boolean, rules = [rule(`${id}-r`, false)]) => ({
  id,
  name: `Profile ${id}`,
  description: null,
  document_type: 'invoice',
  is_active,
  rules,
  rule_count: rules.length,
  active_rule_count: rules.filter((r) => r.is_active).length,
  critical_rule_count: 0,
  usage_count: 0,
  last_changed_at: null,
});

const model = (name: string, enabled: boolean, configured = true) => ({
  name,
  enabled,
  is_default: false,
  configured,
  available: enabled && configured,
  usage_count: 0,
  recommended: false,
  description: null,
  cost: null,
  speed: null,
  quality: null,
});

const stage = (name: 'anonymization' | 'ai_analysis', enabled: boolean, user_can_skip = true) => ({
  stage: name,
  enabled,
  user_can_skip,
  can_disable: true,
  user_skippable: true,
  last_changed_at: null,
});

const settings: AdminSettings = {
  models: [model('gpt-4.1', true), model('gpt-4o', false), model('o3', true, false)],
  default_model: 'gpt-4.1',
  stages: [stage('anonymization', true, false), stage('ai_analysis', false)],
  global_profiles: [profile('a', false), profile('b', true)],
  effective_pipeline: [],
  last_change: null,
};

test('administrators see every disabled model, profile and rule by name', () => {
  const items = restrictionsFromAdminSettings(settings);
  assert.deepEqual(ids(items), [
    'required:anonymization',
    'stages:ai_analysis',
    'models:gpt-4o',
    'models:o3',
    'profiles:a',
    // Rules of the disabled profile "a" are not listed one by one
    'rules:b-r',
  ]);
  assert.equal(items.find((i) => i.id === 'o3')?.detail, 'not configured');
  assert.equal(items.find((i) => i.id === 'b-r')?.detail, 'Profile b');
});

test('named items replace the generic notice and duplicates are dropped', () => {
  const merged = mergeRestrictions(
    restrictionsFromOptions({
      ...options,
      disabled_stages: ['ai_analysis'],
      notices: ['models_blocked'],
    }),
    restrictionsFromAdminSettings(settings),
  );
  const list = ids(merged);
  assert.equal(list.filter((id) => id === 'stages:ai_analysis').length, 1);
  assert.ok(!list.includes(`models:${GENERIC}`));
  assert.ok(list.includes('models:gpt-4o'));
});

test('groups keep a fixed order and skip empty ones', () => {
  const groups = groupRestrictions(restrictionsFromAdminSettings(settings));
  assert.deepEqual(
    groups.map((g) => g.group),
    ['stages', 'required', 'models', 'profiles', 'rules'],
  );
});
