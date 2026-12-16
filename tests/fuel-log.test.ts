import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addFill,
  latestVsAverage,
  linePoints,
  parseJod,
  parseKm,
  parseLitres,
  readFuel,
  rollingAverage,
  twoLines,
  segments,
  summarise,
  type Fill,
} from '../src/features/fuel-log/logic';

const fill = (id: string, date: string, km: number, litres: number, fils: number): Fill => ({ id, date, km, litres, fils });

const log: Fill[] = [
  fill('a', '2026-01-05', 10000, 40, 36000),
  fill('b', '2026-02-02', 10400, 30, 27000), // 400 km on 30 L = 7.5 L/100km
  fill('c', '2026-03-01', 10900, 40, 36000), // 500 km on 40 L = 8.0 L/100km
];

test('money is read in fils, with comma or dot, and bad amounts are refused', () => {
  assert.equal(parseJod('12'), 12000);
  assert.equal(parseJod('12.5'), 12500);
  assert.equal(parseJod('12,125'), 12125);
  assert.equal(parseJod('٢٫٥'), 2500, 'Arabic decimal separator');
  assert.equal(parseJod('12.1234'), null, 'more than three decimals');
  assert.equal(parseJod('.5'), null);
  assert.equal(parseJod('0'), null);
  assert.equal(parseJod('-3'), null);
  assert.equal(parseJod('abc'), null);
});

test('litres allow two decimals and a sensible range', () => {
  assert.equal(parseLitres('38.456'), null);
  assert.equal(parseLitres('38.45'), 38.45);
  assert.equal(parseLitres('0.4'), null);
  assert.equal(parseLitres('201'), null);
});

test('odometer is a whole number from 1 to 999999', () => {
  assert.equal(parseKm('10400'), 10400);
  assert.equal(parseKm('0'), null);
  assert.equal(parseKm('1000000'), null);
  assert.equal(parseKm('10.4'), null);
});

test('a fill is refused for a bad date, a repeated odometer reading, or a full log', () => {
  const input = { date: '2026-03-01', km: '10400', litres: '30', cost: '27' };
  assert.deepEqual(addFill(log, { ...input, date: '2026-02-31' }, 'x'), { ok: false, field: 'date' });
  assert.deepEqual(addFill(log, input, 'x'), { ok: false, field: 'km-dup' });
  assert.deepEqual(addFill(log, { ...input, km: '11000', litres: '' }, 'x'), { ok: false, field: 'litres' });
  const many = Array.from({ length: 300 }, (_, i) => fill(`f${i}`, '2025-01-01', 1000 + i, 20, 10000));
  assert.deepEqual(addFill(many, { ...input, km: '99999' }, 'x'), { ok: false, field: 'full' });
});

test('a new fill is put in odometer order, even if entered out of order', () => {
  const r = addFill(log, { date: '2025-12-01', km: '9500', litres: '35', cost: '31.5' }, 'early');
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.value.map((f) => f.id), ['early', 'a', 'b', 'c']);
});

test('consumption uses the full-tank stretch ending at each fill', () => {
  const segs = segments(log);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].distance, 400);
  assert.ok(Math.abs(segs[0].lPer100 - 7.5) < 1e-9);
  assert.ok(Math.abs(segs[1].lPer100 - 8) < 1e-9);
  assert.ok(Math.abs(segs[0].filsPerKm - 27000 / 400) < 1e-9);
});

test('segments skip zero or negative distances instead of dividing by zero', () => {
  const dup = [fill('a', '2026-01-01', 1000, 30, 20000), fill('b', '2026-01-02', 1000, 30, 20000)];
  assert.equal(segments(dup).length, 0);
});

test('summary: average consumption and cost per km cover the distance after the first fill', () => {
  const s = summarise(log);
  assert.equal(s.distance, 900);
  assert.equal(s.spentFils, 99000, 'all fuel paid, including the first fill');
  assert.equal(s.litres, 70);
  assert.ok(s.lPer100 !== null && Math.abs(s.lPer100 - 70 / 9) < 1e-9);
  assert.ok(s.filsPerKm !== null && Math.abs(s.filsPerKm - 63000 / 900) < 1e-9);
});

test('summary with fewer than two fills has no averages', () => {
  const s = summarise([log[0]]);
  assert.equal(s.lPer100, null);
  assert.equal(s.filsPerKm, null);
  assert.equal(s.spentFils, 36000);
});

test('rolling average looks back over a window, and shorter at the start', () => {
  assert.deepEqual(rollingAverage([6, 9, 3, 6], 3), [6, 7.5, 6, 6]);
  assert.deepEqual(rollingAverage([], 3), []);
});

test('latest stretch is compared with the average within five percent', () => {
  const segs = segments(log);
  assert.equal(latestVsAverage(segs, 7.5), 'worse');
  assert.equal(latestVsAverage(segs, 8.2), 'same');
  assert.equal(latestVsAverage(segs, 9), 'better');
  assert.equal(latestVsAverage(segs, null), null);
  assert.equal(latestVsAverage([], 8), null);
});

test('chart points stay inside the box, and a flat line sits in the middle', () => {
  const pts = linePoints([5, 10, 7.5], 300, 120, 12);
  assert.equal(pts.length, 3);
  for (const p of pts) {
    assert.ok(p.x >= 12 && p.x <= 288);
    assert.ok(p.y >= 12 && p.y <= 108);
  }
  assert.equal(pts[0].y, 108, 'lowest value at the bottom');
  assert.equal(pts[1].y, 12, 'highest value at the top');
  assert.deepEqual(linePoints([4, 4, 4], 100, 100, 10).map((p) => p.y), [50, 50, 50]);
  assert.equal(linePoints([3], 100, 100)[0].x, 50);
  assert.deepEqual(linePoints([], 100, 100), []);
});

test('raw and smoothed lines keep their own x positions and share one y scale', () => {
  const lines = twoLines([5, 10, 7.5], [5, 7.5, 7.5], 300, 120, 12);
  assert.deepEqual(lines.raw.map((p) => p.x), lines.smooth.map((p) => p.x));
  assert.equal(lines.raw[1].x, 150);
  assert.equal(lines.raw[1].y, 12, '10 is the highest value overall');
  assert.ok(lines.smooth[0].y > lines.raw[1].y, 'a lower value sits lower on the same scale');
  assert.equal(lines.smooth[0].y, lines.raw[0].y, 'same value gives the same height');
});

test('stored fuel data is cleaned on load', () => {
  assert.deepEqual(readFuel(null), []);
  const out = readFuel([
    { id: 'z', date: '2026-02-01', km: 300, litres: 20, fils: 18000 },
    { id: 'y', date: '2026-02-01', km: 300, litres: 22, fils: 19000 }, // same km: dropped
    { id: 'x', date: '2026-13-01', km: 200, litres: 20, fils: 18000 }, // bad date
    { id: 'w', date: '2026-01-01', km: 100, litres: 9999, fils: 18000 }, // bad litres
    { id: 'v', date: '2026-01-01', km: 100, litres: 25.555, fils: 18000 },
    'junk',
  ]);
  assert.deepEqual(out.map((f) => f.id), ['v', 'z']);
  assert.equal(out[0].litres, 25.56);
});
