import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breakdown, makePlan, type Plan, type Raw } from '../src/features/ownership-cost/logic';

const raw: Raw = {
  km: '15000', lPer100: '8', price: '0.950', service: '60', insurance: '300', licence: '50', repairs: '100', valueNow: '', valueNext: '',
};
const plan = (over: Partial<Plan> = {}): Plan => ({
  km: 15000, lPer100: 8, priceFils: 950, serviceFils: 60_000, insuranceFils: 300_000, licenceFils: 50_000,
  repairsFils: 100_000, valueLostFils: null, ...over,
});

test('a typical year adds up: 1200 litres of fuel, 1.5 services, insurance, licence and repairs', () => {
  const r = makePlan(raw);
  assert.ok(r.ok);
  const b = breakdown(r.value);
  const fuel = b.items.find((i) => i.category === 'fuel')!;
  assert.equal(fuel.fils, 1_140_000, '1200 L at 0.950 JOD');
  assert.equal(b.services, 1.5);
  assert.equal(b.totalFils, 1_140_000 + 90_000 + 300_000 + 50_000 + 100_000);
  assert.equal(b.monthlyFils, Math.round(b.totalFils / 12));
  assert.equal(b.items.some((i) => i.category === 'value'), false, 'no value line when the value is not given');
});

test('service cost is the average a year: 8,000 km is 0.8 of a service, 25,000 km is 2.5', () => {
  const b8 = breakdown(plan({ km: 8000 }));
  assert.equal(b8.services, 0.8);
  assert.equal(b8.items.find((i) => i.category === 'service')!.fils, 48_000);
  assert.equal(breakdown(plan({ km: 10000 })).services, 1);
  assert.equal(breakdown(plan({ km: 25000 })).services, 2.5);
});

test('percentages come from the total, and cost per km is in fils', () => {
  const b = breakdown(plan());
  assert.equal(b.items.find((i) => i.category === 'fuel')!.pct, 68);
  assert.equal(b.filsPerKm, Math.round(b.totalFils / 15000));
});

test('value lost appears only when both values are given, and counts in the total', () => {
  const r = makePlan({ ...raw, valueNow: '8000', valueNext: '7200' });
  assert.ok(r.ok);
  assert.equal(r.value.valueLostFils, 800_000, 'cars above 5,000 JOD are allowed');
  const b = breakdown(r.value);
  assert.equal(b.items.find((i) => i.category === 'value')!.fils, 800_000);
});

test('bad input names the field to fix', () => {
  const fail = (over: Partial<Raw>) => {
    const r = makePlan({ ...raw, ...over });
    return r.ok ? null : r.field;
  };
  assert.equal(fail({ km: '0' }), 'km');
  assert.equal(fail({ lPer100: '0' }), 'lPer100');
  assert.equal(fail({ lPer100: '50' }), 'lPer100', 'no car uses 50 litres per 100 km');
  assert.equal(fail({ lPer100: '8.55' }), 'lPer100', 'one decimal at most');
  assert.equal(fail({ price: '' }), 'price', 'fuel price is needed');
  assert.equal(fail({ insurance: '-5' }), 'insurance');
  assert.equal(fail({ valueNow: '0', valueNext: '0' }), 'valueNow', 'a car worth nothing has no value to lose');
  assert.equal(fail({ valueNow: '5000', valueNext: '' }), 'valueNext', 'both values or neither');
  assert.equal(fail({ valueNow: '', valueNext: '5000' }), 'valueNext');
  assert.equal(fail({ valueNow: '5000', valueNext: '5200' }), 'valueNext', 'a car cannot gain value in this plan');
  assert.equal(fail({ valueNow: '1000000', valueNext: '1' }), 'valueNow', 'six digits at most');
});

test('Arabic digits and a decimal comma work for consumption and price', () => {
  const r = makePlan({ ...raw, lPer100: '٨٫٥', price: '٠٫٩٥٠' });
  assert.ok(r.ok);
  assert.equal(r.value.lPer100, 8.5);
  assert.equal(r.value.priceFils, 950);
});

test('a zero in an optional cost is fine', () => {
  const r = makePlan({ ...raw, repairs: '0', licence: '' });
  assert.ok(r.ok);
  assert.equal(r.value.repairsFils, 0);
  assert.equal(r.value.licenceFils, 0);
});

test('thousands in yearly amounts, decimals in the price of a litre', () => {
  const r = makePlan({ km: '15000', lPer100: '8', price: '1,050', service: '', insurance: '1,200', licence: '', repairs: '', valueNow: '9,000', valueNext: '8,000' });
  assert.ok(r.ok);
  assert.equal(r.value.priceFils, 1050);
  assert.equal(r.value.insuranceFils, 1_200_000);
  assert.equal(r.value.valueLostFils, 1_000_000);
});
