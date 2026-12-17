import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStored, resolveTheme, toggled } from '../src/features/night-mode/logic';
import { strings } from '../src/features/night-mode/strings';

test('with no saved choice the page follows the device setting', () => {
  assert.equal(resolveTheme(null, true), 'dark');
  assert.equal(resolveTheme(null, false), 'light');
});

test('a saved choice beats the device setting in both directions', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
});

test('junk in storage is treated as no choice', () => {
  assert.equal(parseStored('blue'), null);
  assert.equal(parseStored('DARK'), null);
  assert.equal(parseStored(''), null);
  assert.equal(parseStored(null), null);
  assert.equal(parseStored('{"theme":"dark"}'), null);
  assert.equal(parseStored('dark'), 'dark');
});

test('toggling flips the theme both ways', () => {
  assert.equal(toggled('light'), 'dark');
  assert.equal(toggled('dark'), 'light');
  assert.equal(toggled(toggled('light')), 'light');
});

test('switch copy exists in both languages', () => {
  for (const lang of ['en', 'ar'] as const) {
    for (const v of Object.values(strings[lang])) assert.ok(v.trim().length > 0);
  }
});
