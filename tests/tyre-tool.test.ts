import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  barToPsi,
  diameterChangePct,
  dimensions,
  loadKg,
  parseBar,
  parseDot,
  parsePsi,
  parseSize,
  pressureVerdict,
  psiToBar,
  sizeFit,
  speedKmh,
  tyreAge,
} from '../src/features/tyre-tool/logic';

test('a full size code is read into width, profile, rim, load and speed', () => {
  assert.deepEqual(parseSize('205/55 R16 91V'), { width: 205, aspect: 55, rim: 16, load: 91, speed: 'V' });
  assert.deepEqual(parseSize('195/65R15'), { width: 195, aspect: 65, rim: 15 });
  assert.deepEqual(parseSize('  225/45 r17 94w '), { width: 225, aspect: 45, rim: 17, load: 94, speed: 'W' });
});

test('a ZR size and an SUV load index are read', () => {
  assert.deepEqual(parseSize('225/45ZR17 94W'), { width: 225, aspect: 45, rim: 17, load: 94, speed: 'W' });
  assert.deepEqual(parseSize('265/65 R17 112H'), { width: 265, aspect: 65, rim: 17, load: 112, speed: 'H' });
});

test('sizes that are not real tyres, or have unknown load or speed codes, are refused', () => {
  for (const bad of ['205/55', '205 55 16', 'abc', '999/55R16', '205/5R16', '205/55R40', '205/55R16 91Z', '205/55R16 200V', '205/55R16 91', '']) {
    assert.equal(parseSize(bad), null, bad);
  }
});

test('load index and speed symbol look up correctly, and unknown values give null', () => {
  assert.equal(loadKg(91), 615);
  assert.equal(loadKg(100), 800);
  assert.equal(loadKg(104), 900);
  assert.equal(loadKg(69), null);
  assert.equal(loadKg(115), null);
  assert.equal(speedKmh('T'), 190);
  assert.equal(speedKmh('H'), 210);
  assert.equal(speedKmh('Z'), null);
});

test('overall diameter and revs per km follow from the size', () => {
  const d = dimensions(parseSize('205/55R16')!);
  assert.ok(Math.abs(d.sidewallMm - 112.75) < 1e-9);
  assert.ok(Math.abs(d.diameterMm - 631.9) < 0.01);
  assert.ok(Math.abs(d.circumferenceMm - 1985.1) < 0.1);
  assert.ok(Math.abs(d.revsPerKm - 503.7) < 0.1);
});

test('a close alternative size is within 3 percent, and a much larger one is flagged', () => {
  const base = dimensions(parseSize('205/55R16')!);
  const close = dimensions(parseSize('225/45R17')!);
  const pct = diameterChangePct(base, close);
  assert.ok(Math.abs(pct) < 1, `expected under 1 percent, got ${pct}`);
  assert.equal(sizeFit(pct), 'close');
  const big = dimensions(parseSize('245/35R20')!);
  assert.equal(sizeFit(diameterChangePct(base, big)), 'different');
  assert.equal(sizeFit(-3), 'close');
  assert.equal(sizeFit(3.1), 'different');
});

test('DOT code: week and year are read, and impossible weeks are refused', () => {
  assert.deepEqual(parseDot('1218'), { week: 12, year: 2018 });
  assert.equal(parseDot('0008'), null, 'week zero');
  assert.equal(parseDot('5418'), null, 'week 54');
  assert.equal(parseDot('12'), null, 'too short');
  assert.equal(parseDot('12a8'), null);
});

test('tyre age: under six years is ok, six to nine is inspect, ten or more is replace', () => {
  assert.deepEqual(tyreAge('1218', 2026), { year: 2018, years: 8, verdict: 'inspect' });
  assert.equal(tyreAge('2424', 2026)?.verdict, 'ok');
  assert.equal(tyreAge('1216', 2026)?.verdict, 'replace');
  assert.equal(tyreAge('0620', 2026)?.verdict, 'inspect', 'exactly six years');
  assert.equal(tyreAge('4030', 2026), null, 'a date in the future');
});

test('psi and bar convert both ways', () => {
  assert.ok(Math.abs(barToPsi(2.5) - 36.26) < 0.01);
  assert.ok(Math.abs(psiToBar(36.26) - 2.5) < 0.01);
  assert.equal(parseBar('2,4'), 2.4);
  assert.equal(parseBar('9'), null);
  assert.equal(parsePsi('36.5'), 36.5);
  assert.equal(parsePsi('3'), null);
});

test('pressure is ok within 0.2 bar of the sticker value, otherwise low or high', () => {
  assert.equal(pressureVerdict(2.4, 2.2), 'ok');
  assert.equal(pressureVerdict(2.4, 2.1), 'low');
  assert.equal(pressureVerdict(2.4, 2.7), 'high');
  assert.equal(pressureVerdict(2.4, 2.6), 'ok');
});
