import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMark, CHECKS, makeRequest, MAX_MARKS, noMarks, readRequests, removeMark, totalMarks, type Input } from '../src/features/courtesy-car/logic';

const good: Input = { id: 'r1', booking: 'AB12CD', carClass: 'suv', day: '2027-01-10', fuel: 4, km: '  84210 ', marks: { front: 2, rear: 0, left: 1, right: 0, roof: 0 }, checks: ['keys', 'papers', 'nope' as never] };
const TODAY = '2026-12-15';

test('a valid request is kept with trimmed km and only known checks', () => {
  const r = makeRequest(good, TODAY);
  assert.ok(r.ok);
  assert.equal(r.value.km, 84210);
  assert.deepEqual(r.value.checks, CHECKS.filter((c) => c === 'keys' || c === 'papers'));
  assert.equal(totalMarks(r.value.marks), 3);
});

test('a day in the past, a fuel level off the scale and a bad booking code are refused', () => {
  assert.deepEqual(makeRequest({ ...good, day: '2026-12-14' }, TODAY), { ok: false, field: 'day' });
  assert.deepEqual(makeRequest({ ...good, day: '2026-02-30' }, '2026-01-01'), { ok: false, field: 'day' });
  assert.deepEqual(makeRequest({ ...good, fuel: 5 }, TODAY), { ok: false, field: 'fuel' });
  assert.deepEqual(makeRequest({ ...good, booking: 'AB-1' }, TODAY), { ok: false, field: 'booking' });
  assert.deepEqual(makeRequest({ ...good, km: '12.5' }, TODAY), { ok: false, field: 'km' });
  assert.deepEqual(makeRequest({ ...good, km: '-3' }, TODAY), { ok: false, field: 'km' });
});

test('an empty odometer is allowed and a sample booking is allowed', () => {
  const r = makeRequest({ ...good, km: '', booking: 'sample' }, TODAY);
  assert.ok(r.ok);
  assert.equal(r.value.km, null);
});

test('scratch marks are counted per zone and capped', () => {
  let m = noMarks();
  for (let i = 0; i < MAX_MARKS + 5; i++) m = addMark(m, 'roof');
  assert.equal(m.roof, MAX_MARKS);
  assert.equal(removeMark(noMarks(), 'rear').rear, 0, 'never below zero');
  assert.equal(removeMark(m, 'roof').roof, MAX_MARKS - 1);
});

test('saved requests that are edited or broken are dropped, the rest load', () => {
  const ok = makeRequest(good, TODAY);
  assert.ok(ok.ok);
  const list = readRequests([ok.value, { id: 'x', booking: 'AB12CD', carClass: 'van', day: '2027-01-01', fuel: 4, km: null, marks: noMarks() }, null, 'junk', { ...ok.value, marks: { front: 'lots' } }]);
  assert.deepEqual(list.map((r) => r.id), ['r1']);
  assert.equal(list[0].marks.front, 2);
  assert.deepEqual(readRequests('not a list'), []);
});
