import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LIGHTS,
  SEVERITIES,
  badgeFor,
  filterBySeverity,
  isSeverity,
  lightById,
  parseLightParam,
  sortByUrgency,
} from '../src/features/warning-lights/logic';
import { strings } from '../src/features/warning-lights/strings';

test('every light has a unique id and a known severity', () => {
  const ids = LIGHTS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of LIGHTS) assert.ok(isSeverity(l.severity), l.id);
});

test('every light has copy in English and Arabic, with no empty text', () => {
  for (const lang of ['en', 'ar'] as const) {
    for (const l of LIGHTS) {
      const c = strings[lang].lights[l.id as keyof typeof strings.en.lights];
      assert.ok(c, `${lang} missing ${l.id}`);
      assert.ok(c.name.trim().length >= 3, `${lang} ${l.id} name`);
      assert.ok(c.means.trim().length > 12, `${lang} ${l.id} means`);
      assert.ok(c.todo.trim().length > 20, `${lang} ${l.id} todo`);
    }
    for (const sev of SEVERITIES) {
      assert.ok(strings[lang].sev[sev]);
      assert.ok(strings[lang].sevHint[sev]);
    }
  }
});

test('the stop-now lights come before the others, and sorting keeps the order inside a group', () => {
  const shuffled = [...LIGHTS].reverse();
  const sorted = sortByUrgency(shuffled);
  const firstSoon = sorted.findIndex((l) => l.severity !== 'stop');
  assert.ok(sorted.slice(0, firstSoon).every((l) => l.severity === 'stop'));
  assert.ok(sorted.slice(firstSoon).every((l) => l.severity !== 'stop'));
  const stops = sorted.filter((l) => l.severity === 'stop').map((l) => l.id);
  const expected = shuffled.filter((l) => l.severity === 'stop').map((l) => l.id);
  assert.deepEqual(stops, expected);
});

test('filtering by severity returns only that group, and "all" returns everything', () => {
  assert.equal(filterBySeverity(LIGHTS, 'all').length, LIGHTS.length);
  for (const sev of SEVERITIES) {
    const got = filterBySeverity(LIGHTS, sev);
    assert.ok(got.length > 0, sev);
    assert.ok(got.every((l) => l.severity === sev));
  }
});

test('lookups never match object prototype names', () => {
  assert.equal(lightById('constructor'), undefined);
  assert.equal(lightById('__proto__'), undefined);
  assert.equal(lightById('toString'), undefined);
  assert.equal(lightById(''), undefined);
  assert.equal(lightById(null), undefined);
  assert.equal(lightById('oil')?.severity, 'stop');
});

test('the l parameter is accepted only when it names a real light', () => {
  assert.equal(parseLightParam('#/warning-lights?l=oil'), 'oil');
  assert.equal(parseLightParam('#/warning-lights?l=engine&x=1'), 'engine');
  assert.equal(parseLightParam('#/warning-lights'), null);
  assert.equal(parseLightParam('#/warning-lights?l='), null);
  assert.equal(parseLightParam('#/warning-lights?l=%3Cscript%3E'), null);
  assert.equal(parseLightParam('#/warning-lights?l=' + 'a'.repeat(5000)), null);
  assert.equal(parseLightParam('#/warning-lights?l=constructor'), null);
});

test('each severity maps to the shared urgency badge', () => {
  assert.equal(badgeFor('stop'), 'safety');
  assert.equal(badgeFor('soon'), 'soon');
  assert.equal(badgeFor('note'), 'later');
});
