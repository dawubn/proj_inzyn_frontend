import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEFAULT_ANALYSIS_SETTINGS,
  documentTypeRequired,
  toStartOptions,
  type AnalysisAvailability,
} from '../src/lib/analysisOptions.ts';

const available: AnalysisAvailability = {
  redaction_categories: ['person', 'address', 'pesel'],
  ai_analysis_available: true,
  ai_models: [{ name: 'gpt-4.1' }] as AnalysisAvailability['ai_models'],
  default_ai_model: 'gpt-4.1',
};

const userTurnedEverythingOff = {
  ...DEFAULT_ANALYSIS_SETTINGS,
  anonymizationEnabled: false,
  redactionCategories: [],
  aiAnalysisEnabled: false,
};

test('the user may turn stages off when the administrator allows it', () => {
  const options = toStartOptions(userTurnedEverythingOff, available);
  assert.equal(options.anonymize, false);
  assert.deepEqual(options.redactionCategories, []);
  assert.equal(options.aiAnalysis, false);
});

test('stages required by the administrator stay on and mask every kind of data', () => {
  const options = toStartOptions(userTurnedEverythingOff, {
    ...available,
    anonymization_can_be_disabled: false,
    ai_analysis_can_be_disabled: false,
  });
  assert.equal(options.anonymize, true);
  assert.deepEqual(options.redactionCategories, ['person', 'address', 'pesel']);
  assert.equal(options.aiAnalysis, true);
  assert.equal(options.aiModel, 'gpt-4.1');
});

test('a required AI analysis is not started when the server has none', () => {
  const options = toStartOptions(userTurnedEverythingOff, {
    ...available,
    ai_analysis_available: false,
    ai_analysis_can_be_disabled: false,
  });
  assert.equal(options.aiAnalysis, false);
  assert.equal(options.aiModel, null);
});

test('a document type is required only when formal validation runs without auto-detection', () => {
  assert.equal(documentTypeRequired({ ...available, type_detection_enabled: false }), true);
  assert.equal(
    documentTypeRequired({
      ...available,
      type_detection_enabled: false,
      strict_rules_enabled: false,
    }),
    false,
  );
  assert.equal(documentTypeRequired(available), false);
  assert.equal(documentTypeRequired(undefined), false);
});
