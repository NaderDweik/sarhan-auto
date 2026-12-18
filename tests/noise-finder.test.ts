import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAUSES, SOUNDS, WHERES, WHENS, needsStopCheck, rankCauses } from '../src/features/noise-finder/logic';

test('every cause lists only known sounds, places and moments, with no duplicates', () => {
  for (const c of CAUSES) {
    assert.ok(c.sounds.length > 0 && c.where.length > 0 && c.when.length > 0, c.id);
    for (const s of c.sounds) assert.ok(SOUNDS.includes(s), `${c.id} ${s}`);
    for (const w of c.where) assert.ok(WHERES.includes(w) && w !== 'unsure', `${c.id} ${w}`);
    for (const w of c.when) assert.ok(WHENS.includes(w) && w !== 'unsure', `${c.id} ${w}`);
    assert.equal(new Set(c.sounds).size, c.sounds.length, c.id);
  }
  assert.equal(new Set(CAUSES.map((c) => c.id)).size, CAUSES.length);
});

test('a grinding noise under braking at the front ranks the brakes first', () => {
  const top = rankCauses({ sound: 'grind', where: 'front', when: 'braking' });
  assert.ok(top.length >= 1);
  assert.ok(['brake-pads', 'brake-discs'].includes(top[0].cause.id));
  assert.equal(top[0].cause.urgency, 'safety');
});

test('a hum that changes with turning at the front points to the wheel bearing', () => {
  const top = rankCauses({ sound: 'hum', where: 'front', when: 'turning' });
  assert.equal(top[0].cause.id, 'wheel-bearing');
});

test('a sound that matches nothing gives an empty list, not a guess', () => {
  assert.deepEqual(rankCauses({ sound: 'whine', where: 'front', when: 'bumps' }), []);
});

test('"unsure" keeps every cause with the sound, so the answer never hides a match', () => {
  const all = rankCauses({ sound: 'knock', where: 'unsure', when: 'unsure' }, 99);
  const expected = CAUSES.filter((c) => c.sounds.includes('knock')).length;
  assert.equal(all.length, expected);
});

test('results are capped, and the highest score comes first', () => {
  const top = rankCauses({ sound: 'knock', where: 'unsure', when: 'unsure' });
  assert.ok(top.length <= 3);
  const scores = rankCauses({ sound: 'knock', where: 'front', when: 'bumps' }, 99).map((r) => r.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
});

test('within the same score, safety causes come before later ones', () => {
  const ranked = rankCauses({ sound: 'rattle', where: 'unsure', when: 'unsure' }, 99);
  const rank = { safety: 0, soon: 1, later: 2 } as const;
  for (let i = 1; i < ranked.length; i++) {
    if (ranked[i].score === ranked[i - 1].score) {
      assert.ok(rank[ranked[i - 1].cause.urgency] <= rank[ranked[i].cause.urgency]);
    }
  }
});

test('grinding while braking, or not sure when, always asks for a stop check', () => {
  assert.equal(needsStopCheck({ sound: 'grind', where: 'front', when: 'braking' }), true);
  assert.equal(needsStopCheck({ sound: 'grind', where: 'unsure', when: 'unsure' }), true);
  assert.equal(needsStopCheck({ sound: 'grind', where: 'front', when: 'turning' }), false);
  assert.equal(needsStopCheck({ sound: 'hum', where: 'front', when: 'braking' }), false);
});

test('every cause has name, explanation and next step in both languages', async () => {
  const { strings } = await import('../src/features/noise-finder/strings');
  for (const lang of ['en', 'ar'] as const) {
    for (const c of CAUSES) {
      const copy = strings[lang].causes[c.id as keyof typeof strings.en.causes];
      assert.ok(copy, `${lang} ${c.id}`);
      assert.ok(copy.name.trim() && copy.what.trim().length > 12 && copy.todo.trim().length > 12, `${lang} ${c.id}`);
    }
    assert.equal(Object.keys(strings[lang].causes).length, CAUSES.length, `${lang} has extra causes`);
    for (const s of SOUNDS) assert.ok(strings[lang].sounds[s], `${lang} sound ${s}`);
    for (const w of WHERES) assert.ok(strings[lang].wheres[w], `${lang} where ${w}`);
    for (const w of WHENS) assert.ok(strings[lang].whens[w], `${lang} when ${w}`);
  }
});
