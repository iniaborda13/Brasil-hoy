import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  convertTemperature,
  formatTemperature,
  resolveIsDark,
  sanitizeSettings,
} from './settings';

test('sanitizeSettings returns defaults for null or invalid input', () => {
  assert.deepEqual(sanitizeSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(sanitizeSettings('invalid'), DEFAULT_SETTINGS);
  assert.deepEqual(sanitizeSettings({ theme: 'neon', defaultTab: 'foo' }), DEFAULT_SETTINGS);
});

test('sanitizeSettings keeps valid values and clamps bad amounts', () => {
  const result = sanitizeSettings({
    theme: 'dark',
    defaultTab: 'clima',
    defaultBrlAmount: 300,
    rankingDisplayMode: 'total',
    temperatureUnit: 'F',
    globalCurrency: 'EUR',
    motionPreference: 'reduced',
  });
  assert.deepEqual(result, {
    theme: 'dark',
    defaultTab: 'clima',
    defaultBrlAmount: 300,
    rankingDisplayMode: 'total',
    temperatureUnit: 'F',
    globalCurrency: 'EUR',
    motionPreference: 'reduced',
  });

  assert.equal(sanitizeSettings({ defaultBrlAmount: -50 }).defaultBrlAmount, 100);
  assert.equal(sanitizeSettings({ defaultBrlAmount: 9_999_999 }).defaultBrlAmount, 100);
  assert.equal(sanitizeSettings({ defaultBrlAmount: 49.6 }).defaultBrlAmount, 50);
});

test('resolveIsDark honors explicit light/dark and falls back to system', () => {
  assert.equal(resolveIsDark('dark', false), true);
  assert.equal(resolveIsDark('dark', true), true);
  assert.equal(resolveIsDark('light', true), false);
  assert.equal(resolveIsDark('light', false), false);
  assert.equal(resolveIsDark('system', true), true);
  assert.equal(resolveIsDark('system', false), false);
});

test('convertTemperature and formatTemperature handle Celsius and Fahrenheit', () => {
  assert.equal(convertTemperature(25, 'C'), 25);
  assert.equal(convertTemperature(0, 'F'), 32);
  assert.equal(convertTemperature(25, 'F'), 77);
  assert.equal(formatTemperature(25.4, 'C'), '25°');
  assert.equal(formatTemperature(25, 'F'), '77°');
  assert.equal(formatTemperature(Number.NaN, 'C'), '0°');
});
