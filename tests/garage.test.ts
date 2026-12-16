import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CARS,
  MAX_SERVICES,
  addService,
  isIsoDay,
  localDay,
  makeCar,
  monthsBetween,
  readGarage,
  serviceState,
  toLatinDigits,
  updateKm,
  type Car,
} from '../src/features/garage/logic';

const base = (): Car => {
  const r = makeCar({ name: 'Family Corolla', year: '2016', km: '81000' }, 'c1', 2027);
  if (!r.ok) throw new Error('fixture');
  return r.value;
};

test('a new car needs a name, a plausible year and a whole mileage', () => {
  assert.deepEqual(makeCar({ name: ' A ', year: '2016', km: '0' }, 'x', 2027), { ok: false, field: 'name' });
  assert.deepEqual(makeCar({ name: 'Golf', year: '1949', km: '0' }, 'x', 2027), { ok: false, field: 'year' });
  assert.deepEqual(makeCar({ name: 'Golf', year: '2028', km: '0' }, 'x', 2027), { ok: false, field: 'year' });
  assert.deepEqual(makeCar({ name: 'Golf', year: '2016', km: '12.5' }, 'x', 2027), { ok: false, field: 'km' });
  assert.deepEqual(makeCar({ name: 'Golf', year: '2016', km: '-1' }, 'x', 2027), { ok: false, field: 'km' });
  assert.deepEqual(makeCar({ name: 'Golf', year: '2016', km: '' }, 'x', 2027), { ok: false, field: 'km' });
  assert.deepEqual(makeCar({ name: 'Golf', year: '2016', km: '1000000' }, 'x', 2027), { ok: false, field: 'km' });
});

test('names are trimmed and extra spaces collapse, but a 41 character name is refused', () => {
  const r = makeCar({ name: '   Dad   s   Civic  ', year: '2010', km: '5' }, 'x', 2027);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.value.name, 'Dad s Civic');
  assert.equal(makeCar({ name: 'a'.repeat(41), year: '2010', km: '5' }, 'x', 2027).ok, false);
});

test('Arabic-Indic digits in the form are read as numbers', () => {
  assert.equal(toLatinDigits('٢٠١٦'), '2016');
  const r = makeCar({ name: 'Civic', year: '٢٠١٦', km: '٨١٠٠٠' }, 'x', 2027);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.value.km, 81000);
});

test('mileage can only go up', () => {
  const car = base();
  assert.equal(updateKm(car, '80999').ok, false);
  const up = updateKm(car, '82000');
  assert.ok(up.ok);
  if (up.ok) assert.equal(up.value.km, 82000);
});

test('a service with a higher mileage moves the car mileage up, and history stays newest first', () => {
  let car = base();
  const a = addService(car, { date: '2025-03-01', km: '70000', note: 'Oil' }, 's1');
  assert.ok(a.ok);
  if (!a.ok) return;
  car = a.value;
  assert.equal(car.km, 81000, 'an older service does not lower the car mileage');
  const b = addService(car, { date: '2026-06-10', km: '90000', note: 'Brakes' }, 's2');
  assert.ok(b.ok);
  if (!b.ok) return;
  assert.equal(b.value.km, 90000);
  assert.deepEqual(b.value.services.map((s) => s.id), ['s2', 's1']);
});

test('a service date must be a real calendar day', () => {
  const car = base();
  for (const date of ['2026-02-30', '2026-13-01', '26-01-01', '', '2026-1-1']) {
    assert.deepEqual(addService(car, { date, km: '1', note: '' }, 's'), { ok: false, field: 'date' }, date);
  }
  assert.equal(isIsoDay('2024-02-29'), true, 'leap day exists in 2024');
  assert.equal(isIsoDay('2025-02-29'), false);
});

test('a note longer than 200 characters is refused, and a full history is refused', () => {
  const car = base();
  assert.deepEqual(addService(car, { date: '2026-01-01', km: '1', note: 'x'.repeat(201) }, 's'), { ok: false, field: 'note' });
  const full: Car = { ...car, services: Array.from({ length: MAX_SERVICES }, (_, i) => ({ id: `s${i}`, date: '2020-01-01', km: 1, note: '' })) };
  assert.deepEqual(addService(full, { date: '2026-01-01', km: '1', note: '' }, 'z'), { ok: false, field: 'full' });
});

test('local day is built from local parts, so late evening does not slip to the next day', () => {
  const late = new Date(2026, 4, 9, 23, 30);
  assert.equal(localDay(late), '2026-05-09');
  assert.equal(localDay(new Date(2026, 0, 1, 0, 5)), '2026-01-01');
});

test('months between days count whole months and never go negative', () => {
  assert.equal(monthsBetween('2025-03-15', '2026-03-14'), 11);
  assert.equal(monthsBetween('2025-03-15', '2026-03-15'), 12);
  assert.equal(monthsBetween('2026-06-01', '2026-01-01'), 0);
});

test('service state: none, ok, due by mileage, due by time', () => {
  const car = base();
  assert.deepEqual(serviceState(car, '2026-12-15'), { state: 'none' });
  const logged = addService(car, { date: '2026-06-01', km: '81000', note: '' }, 's');
  assert.ok(logged.ok);
  if (!logged.ok) return;
  assert.equal(serviceState(logged.value, '2026-12-15').state, 'ok');
  const far = updateKm(logged.value, '91000');
  assert.ok(far.ok);
  if (far.ok) assert.equal(serviceState(far.value, '2026-12-15').state, 'due');
  const old = addService(car, { date: '2025-10-01', km: '81000', note: '' }, 's');
  assert.ok(old.ok);
  if (old.ok) {
    const s = serviceState(old.value, '2026-12-15');
    assert.deepEqual(s.state === 'due' && s.reason, 'time');
  }
});

test('storage junk is dropped, never thrown on', () => {
  assert.deepEqual(readGarage(null), []);
  assert.deepEqual(readGarage('[{}]'), []);
  assert.deepEqual(readGarage([null, 7, 'x', { id: '../x', name: 'Bad', year: 2010, km: 1, services: [] }]), []);
  const cars = readGarage([
    { id: 'ok1', name: '  Golf ', year: 2016, km: 10, services: [
      { id: 'a', date: '2026-02-30', km: 1, note: '' },
      { id: 'b', date: '2025-05-01', km: 9000, note: '<img src=x>' },
      'junk',
    ] },
    { id: 'ok1', name: 'Duplicate', year: 2010, km: 1, services: [] },
    { id: 'ok2', name: 'Civic', year: 'nineteen', km: 1, services: [] },
  ]);
  assert.equal(cars.length, 1);
  assert.equal(cars[0].name, 'Golf');
  assert.equal(cars[0].km, 9000, 'mileage is raised to the highest service reading');
  assert.equal(cars[0].services.length, 1);
  assert.equal(cars[0].services[0].note, '<img src=x>', 'text is kept as text; escaping happens at render');
});

test('storage keeps at most ten cars', () => {
  const many = Array.from({ length: 15 }, (_, i) => ({ id: `c${i}`, name: `Car ${i}`, year: 2010, km: 1, services: [] }));
  assert.equal(readGarage(many).length, MAX_CARS);
});

test('garage copy has the same keys in English and Arabic, with no empty text', async () => {
  const { strings } = await import('../src/features/garage/strings');
  const keys = (o: object, at = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${at}${k}.`) : [`${at}${k}`]));
  assert.deepEqual(keys(strings.ar).sort(), keys(strings.en).sort());
  for (const k of keys(strings.en)) {
    const v = k.split('.').reduce<any>((o, p) => o[p], strings.ar);
    assert.ok(String(v).trim().length > 0, k);
  }
});
