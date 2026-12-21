import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, applies, buildList, lengthOf, seasonOf } from '../src/features/trip-check/logic';

test('seasons follow the calendar months, with the edges on the right side', () => {
  assert.equal(seasonOf('2026-12-01'), 'winter');
  assert.equal(seasonOf('2026-02-28'), 'winter');
  assert.equal(seasonOf('2026-03-01'), 'spring');
  assert.equal(seasonOf('2026-05-31'), 'spring');
  assert.equal(seasonOf('2026-06-01'), 'summer');
  assert.equal(seasonOf('2026-08-31'), 'summer');
  assert.equal(seasonOf('2026-09-01'), 'autumn');
  assert.equal(seasonOf('2026-11-30'), 'autumn');
});

test('a date that is not a real day has no season', () => {
  assert.equal(seasonOf('2026-02-30'), null);
  assert.equal(seasonOf('2026-13-01'), null);
  assert.equal(seasonOf('26-07-01'), null);
  assert.equal(seasonOf(''), null);
});

test('trip length: 150 km is short, 151 is medium, 600 is long', () => {
  assert.equal(lengthOf(1), 'short');
  assert.equal(lengthOf(150), 'short');
  assert.equal(lengthOf(151), 'medium');
  assert.equal(lengthOf(599), 'medium');
  assert.equal(lengthOf(600), 'long');
});

test('every item id is unique', () => {
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
});

test('the same item never appears in two groups of one list', () => {
  for (const season of ['winter', 'spring', 'summer', 'autumn'] as const) {
    for (const length of ['short', 'medium', 'long'] as const) {
      const ids = buildList(season, length).flatMap((g) => g.items.map((i) => i.id));
      assert.equal(new Set(ids).size, ids.length, `${season} ${length}`);
    }
  }
});

test('a summer trip never gets winter items, and the other way round', () => {
  const summer = buildList('summer', 'medium').flatMap((g) => g.items.map((i) => i.id));
  const winter = buildList('winter', 'medium').flatMap((g) => g.items.map((i) => i.id));
  assert.ok(summer.includes('summerCool'));
  assert.ok(!summer.includes('winterKit'));
  assert.ok(winter.includes('winterKit'));
  assert.ok(!winter.includes('summerCool'));
});

test('short trips skip road items, long trips add the long-only checks', () => {
  const short = ITEMS.filter((i) => applies(i, 'autumn', 'short')).map((i) => i.id);
  assert.ok(short.includes('tyres'), 'before-you-leave checks always apply');
  assert.ok(!short.includes('water'));
  assert.ok(!short.includes('spare'));
  const long = ITEMS.filter((i) => applies(i, 'autumn', 'long')).map((i) => i.id);
  assert.ok(long.includes('spare'));
  assert.ok(long.includes('water'));
});

test('a summer child reminder applies to every trip length', () => {
  for (const length of ['short', 'medium', 'long'] as const) {
    assert.ok(applies(ITEMS.find((i) => i.id === 'summerChild')!, 'summer', length));
  }
});
