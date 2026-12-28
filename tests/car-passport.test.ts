import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodePassport, fitPassport, MAX_LINK, MAX_STOPS, scrub, stopPositions, tokenFromHash, toPassport } from '../src/features/car-passport/logic';
import type { Car } from '../src/features/garage/logic';

const car = (over: Partial<Car> = {}): Car => ({
  id: 'c1',
  name: 'Corolla 2014',
  year: 2014,
  km: 128000,
  services: [
    { id: 's2', date: '2026-03-02', km: 120000, note: 'Oil and filter' },
    { id: 's1', date: '2025-02-10', km: 100000, note: 'Brake pads' },
  ],
  ...over,
});

test('a passport keeps the timeline oldest first and drops the owner and plate digits', () => {
  const p = toPassport(car({ name: 'Corolla 0791234567', services: [{ id: 'x', date: '2025-01-01', km: 5, note: 'Call 0791234567 for parts' }] }));
  assert.equal(p.name, 'Corolla');
  assert.equal(p.stops[0].note, 'Call for parts');
  const q = toPassport(car());
  assert.deepEqual(q.stops.map((s) => s.date), ['2025-02-10', '2026-03-02']);
});

test('a passport round trips through the link, including Arabic text', () => {
  const p = toPassport(car({ name: 'كورولا ٢٠١٤' }), true);
  const { token, passport } = fitPassport(p);
  assert.ok(token.length <= MAX_LINK);
  assert.deepEqual(decodePassport(token), { ok: true, value: passport });
  assert.equal(passport.name, 'كورولا ٢٠١٤');
});

test('a long history is trimmed to fit a link, keeping the newest stops and counting the rest', () => {
  const many = Array.from({ length: 40 }, (_, i) => ({ id: `s${i}`, date: `2020-01-${String((i % 28) + 1).padStart(2, '0')}`, km: i * 1000, note: 'x'.repeat(50) }));
  const { token, passport } = fitPassport(toPassport(car({ services: many })));
  assert.ok(token.length <= MAX_LINK);
  assert.ok(passport.stops.length <= MAX_STOPS);
  assert.equal(passport.stops.length + passport.dropped, 40);
  const dates = passport.stops.map((x) => x.date);
  assert.deepEqual(dates, [...dates].sort());
});

test('broken or edited links give a reason and never throw', () => {
  assert.deepEqual(decodePassport(null), { ok: false, why: 'link' });
  assert.deepEqual(decodePassport('not base64!'), { ok: false, why: 'link' });
  assert.deepEqual(decodePassport('x'.repeat(MAX_LINK + 1)), { ok: false, why: 'link' });
  const bad = Buffer.from(JSON.stringify({ v: 1, n: 'Car', y: 1900, k: 1, s: 0, d: 0, t: [] })).toString('base64url');
  assert.deepEqual(decodePassport(bad), { ok: false, why: 'data' }, 'year out of range');
  const badDate = Buffer.from(JSON.stringify({ v: 1, n: 'Car', y: 2010, k: 1, s: 0, d: 0, t: [['2026-02-30', 1, 'x']] })).toString('base64url');
  assert.deepEqual(decodePassport(badDate), { ok: false, why: 'data' }, 'impossible day');
  const notJson = Buffer.from('[1,2').toString('base64url');
  assert.deepEqual(decodePassport(notJson), { ok: false, why: 'link' });
});

test('stop positions follow the odometer and stay on the road', () => {
  const p = toPassport(car({ km: 200000 }));
  assert.deepEqual(stopPositions(p), [50, 60]);
  const empty = toPassport(car({ km: 0, services: [] }));
  assert.deepEqual(stopPositions(empty), []);
});

test('the hash token is read and scrub leaves ordinary numbers alone', () => {
  assert.equal(tokenFromHash('#/car-passport?d=abc_-1'), 'abc_-1');
  assert.equal(tokenFromHash('#/car-passport'), null);
  assert.equal(scrub('Changed 2 tyres at 120000 km'), 'Changed 2 tyres at 120000 km');
});

test('scrub keeps a model year or name next to a removed phone number', () => {
  assert.equal(scrub('Corolla 2014 0791234567'), 'Corolla 2014');
  assert.equal(scrub('Camry 2018 front brakes 0791234567 done'), 'Camry 2018 front brakes done');
  assert.equal(scrub('0791234567 2014 Corolla'), '2014 Corolla');
});
