import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Fill } from '../src/features/fuel-log/logic';
import type { Car } from '../src/features/garage/logic';
import { isEmpty, jod, recapFor, sampleRecap, yearChoices } from '../src/features/year-on-the-road/logic';

const fill = (id: string, date: string, km: number, litres: number, fils: number): Fill => ({ id, date, km, litres, fils });
const fills: Fill[] = [
  fill('a', '2025-12-20', 90000, 40, 30000), // last fill of 2025 closes no stretch in 2026
  fill('b', '2026-01-05', 90400, 30, 25000), // stretch 400 km, 30 L, closes in January 2026
  fill('c', '2026-03-10', 91000, 40, 33000), // stretch 600 km, 40 L, March
  fill('d', '2026-03-28', 91000, 10, 8000), // same km: no stretch, cost still counts
  fill('e', '2027-01-02', 91500, 25, 21000), // stretch in 2027 only
];
const car: Car = {
  id: 'c1',
  name: 'Corolla',
  year: 2014,
  km: 91000,
  services: [
    { id: 's1', date: '2026-02-01', km: 90500, note: 'Oil' },
    { id: 's2', date: '2025-06-01', km: 80000, note: 'Brakes' },
  ],
};

test('a year counts the stretches that end in it, and the money of its fill-ups', () => {
  const r = recapFor(2026, fills, [car]);
  assert.equal(r.km, 1000);
  assert.equal(r.litres, 70);
  assert.equal(r.lPer100, 7);
  assert.equal(r.fils, 25000 + 33000 + 8000);
  assert.equal(r.fills, 3);
  assert.equal(r.services, 1);
  assert.equal(r.sample, false);
});

test('km by month adds up to the year total', () => {
  const r = recapFor(2026, fills, [car]);
  assert.equal(r.months.reduce((a, b) => a + b, 0), r.km);
  assert.equal(r.months[0], 400);
  assert.equal(r.months[2], 600);
});

test('a year with no stretches has no consumption figure but still counts services', () => {
  const r = recapFor(2024, fills, [car]);
  assert.equal(r.km, 0);
  assert.equal(r.lPer100, null);
  assert.equal(isEmpty(r), true);
  assert.equal(isEmpty(recapFor(2026, [], [car])), false);
});

test('sample figures are marked as sample and the choices are this year and the one before', () => {
  const s = sampleRecap(2026);
  assert.equal(s.sample, true);
  assert.equal(s.months.reduce((a, b) => a + b, 0), s.km);
  assert.deepEqual(yearChoices(new Date(2026, 11, 15)), [2026, 2025]);
});

test('money is written in dinars with three decimals', () => {
  assert.equal(jod(25000), '25.000');
  assert.equal(jod(1), '0.001');
  assert.equal(jod(0), '0.000');
});
