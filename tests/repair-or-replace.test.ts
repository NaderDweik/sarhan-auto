import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carJod, fmtJod, judge, makeInput, parseYear, type Input, type Raw } from '../src/features/repair-or-replace/logic';

const NOW = 2026;
const base: Raw = { year: '2012', km: '180000', value: '3000', work: '400', other: '', replace: '', sale: '', safety: false };
const input = (over: Partial<Input> = {}): Input => ({
  year: 2012, km: 180000, valueFils: 3_000_000, workFils: 400_000, otherFils: 0, safety: false,
  replaceFils: null, saleFils: 0, ...over,
});

test('a valid form is read into fils and integers', () => {
  const r = makeInput(base, NOW);
  assert.ok(r.ok);
  assert.equal(r.value.valueFils, 3_000_000);
  assert.equal(r.value.workFils, 400_000);
  assert.equal(r.value.otherFils, 0, 'blank other work counts as zero');
  assert.equal(r.value.replaceFils, null, 'blank replacement price means no cash comparison');
});

test('Arabic digits and decimal commas are accepted', () => {
  const r = makeInput({ ...base, year: '٢٠١٢', value: '3000,500', work: '٤٠٠' }, NOW);
  assert.ok(r.ok);
  assert.equal(r.value.year, 2012);
  assert.equal(r.value.valueFils, 3_000_500);
  assert.equal(r.value.workFils, 400_000);
});

test('each bad field is named so the form can point at it', () => {
  const fail = (over: Partial<Raw>) => {
    const r = makeInput({ ...base, ...over }, NOW);
    return r.ok ? null : r.field;
  };
  assert.equal(fail({ year: '1949' }), 'year');
  assert.equal(fail({ year: '2027' }), 'year', 'a year after this one is refused');
  assert.equal(fail({ year: '20x2' }), 'year');
  assert.equal(fail({ km: '0' }), 'km');
  assert.equal(fail({ km: '1000000' }), 'km');
  assert.equal(fail({ value: '0' }), 'value', 'a car worth nothing cannot be compared');
  assert.equal(fail({ value: '' }), 'value');
  assert.equal(fail({ work: '-5' }), 'work');
  assert.equal(fail({ other: 'abc' }), 'other');
  assert.equal(fail({ replace: '0' }), 'replace');
  assert.equal(fail({ sale: '1.2345' }), 'sale', 'more than three decimals is refused');
});

test('a new car or a big repair above 5,000 JOD is accepted', () => {
  const r = makeInput({ ...base, value: '8000', work: '6500', replace: '12000,500', sale: '2500' }, NOW);
  assert.ok(r.ok);
  assert.equal(r.value.valueFils, 8_000_000);
  assert.equal(r.value.workFils, 6_500_000);
  assert.equal(r.value.replaceFils, 12_000_500);
});

test('zero is fine for optional money fields', () => {
  const r = makeInput({ ...base, other: '0', sale: '0' }, NOW);
  assert.ok(r.ok);
  assert.equal(r.value.otherFils, 0);
  assert.equal(r.value.saleFils, 0);
});

test('year rules: the minimum year and the current year are both allowed', () => {
  assert.equal(parseYear('1950', NOW), 1950);
  assert.equal(parseYear('2026', NOW), 2026);
  assert.equal(parseYear('2026', 2025), null, 'the year is read against the date when used');
});

test('a safety item is always fixed first, whatever the price', () => {
  assert.equal(judge(input({ safety: true, workFils: 1000 }), NOW).verdict, 'safety');
});

test('cheap work on a newer car is a repair', () => {
  assert.equal(judge(input({ year: 2020, km: 60000, workFils: 300_000 }), NOW).verdict, 'repair');
});

test('the share of value decides between repair, second quote and replace', () => {
  assert.equal(judge(input({ year: 2020, km: 60000, workFils: 1_499_000 }), NOW).verdict, 'repair', '49.97% is still under half');
  assert.equal(judge(input({ year: 2020, km: 60000, workFils: 1_500_000 }), NOW).verdict, 'check', 'exactly half of a newer car: second quote');
  assert.equal(judge(input({ year: 2020, km: 60000, workFils: 3_000_000 }), NOW).verdict, 'replace', 'work as much as the car is worth');
});

test('an old car tips a half-value repair towards replacing', () => {
  assert.equal(judge(input({ year: 2012, km: 90000, workFils: 1_500_000 }), NOW).verdict, 'check', 'age 14 is not old yet');
  assert.equal(judge(input({ year: 2010, km: 90000, workFils: 1_500_000 }), NOW).verdict, 'replace', 'age 16 is old');
});

test('age 15 or 250,000 km counts as old', () => {
  const oldByAge = judge(input({ year: 2011, km: 60000, workFils: 800_000 }), NOW);
  assert.equal(oldByAge.old, true);
  assert.equal(oldByAge.verdict, 'check', 'a quarter of the value on an old car: second quote');
  const oldByKm = judge(input({ year: 2020, km: 250_000, workFils: 800_000 }), NOW);
  assert.equal(oldByKm.old, true);
  assert.equal(judge(input({ year: 2020, km: 249_999, workFils: 800_000 }), NOW).old, false);
});

test('other expected work counts towards the share of value', () => {
  const j = judge(input({ year: 2020, km: 60000, workFils: 1_000_000, otherFils: 600_000 }), NOW);
  assert.equal(j.sharePct, 53);
  assert.equal(j.verdict, 'check');
});

test('age never goes negative and the cash comparison nets off the sale', () => {
  assert.equal(judge(input({ year: 2026 }), 2025).age, 0);
  const j = judge(input({ replaceFils: 9_000_000, saleFils: 1_000_000, workFils: 400_000 }), NOW);
  assert.deepEqual(j.cash, { repair: 400_000, replace: 8_000_000 });
});

test('money prints with three decimals and a thousands separator', () => {
  assert.equal(fmtJod(12_345), '12.345');
  assert.equal(fmtJod(1_250_500), '1,250.500');
  assert.equal(fmtJod(0), '0.000');
});

test('cash to repair includes the other work', () => {
  const j = judge(input({ workFils: 400_000, otherFils: 100_000, replaceFils: 8_000_000 }), NOW);
  assert.equal(j.cash!.repair, 500_000);
});

test('a comma before three digits is a thousands mark, otherwise it is a decimal comma', () => {
  assert.equal(carJod('3,000'), 3_000_000);
  assert.equal(carJod('12,500.5'), 12_500_500);
  assert.equal(carJod('٣٬٠٠٠'), 3_000_000);
  assert.equal(carJod('0,500'), 500);
  assert.equal(carJod('350,5'), 350_500);
  assert.equal(carJod('3,00,0'), null);
});
