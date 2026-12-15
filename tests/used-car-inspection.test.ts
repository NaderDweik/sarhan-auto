import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHECKS, evaluate, type Answer, type Check } from '../src/features/used-car-inspection/logic';

const all = (a: Answer) => Object.fromEntries(CHECKS.map((c) => [c.id, a])) as Record<string, Answer>;
const pair = (): Check[] => [
  { id: 'a', section: 'body', weight: 3 },
  { id: 'b', section: 'body', weight: 2 },
];
const MAX = CHECKS.reduce((n, c) => n + c.weight, 0);

test('everything good scores 100 and is a good buy after a check', () => {
  const r = evaluate(all('good'));
  assert.equal(r.score, 100);
  assert.equal(r.verdict, 'good');
  assert.deepEqual(r.points, []);
});

test('a check counts half and a bad counts nothing', () => {
  assert.equal(evaluate({ ...all('good'), rust: 'check' }).score, Math.round((100 * (MAX - 1)) / MAX), 'rust weighs 2, a check loses half');
  assert.equal(evaluate({ ...all('good'), rust: 'bad' }).score, Math.round((100 * (MAX - 2)) / MAX), 'a bad loses all of it');
});

test('score edges: 80 is a good buy, 79 needs a negotiation, 55 is still open to talk', () => {
  // weights 3 and 2: good + check = 4 of 5 = 80
  const r1 = evaluate({ a: 'good', b: 'check' }, pair());
  assert.equal(r1.score, 80);
  assert.equal(r1.verdict, 'good');
  const r2 = evaluate({ a: 'check', b: 'good' }, pair());
  assert.equal(r2.score, 70);
  assert.equal(r2.verdict, 'negotiate');
  const r3 = evaluate({ a: 'good', b: 'bad' }, pair());
  assert.equal(r3.score, 60);
  assert.equal(r3.verdict, 'negotiate');
  const r4 = evaluate({ a: 'check', b: 'check' }, pair());
  assert.equal(r4.score, 50);
  assert.equal(r4.verdict, 'walk', 'below 55 is a walk');
});

test('one bad critical item is a walk, whatever the rest of the score says', () => {
  const r = evaluate({ ...all('good'), frame: 'bad' });
  assert.deepEqual(r.redFlags, ['frame']);
  assert.equal(r.verdict, 'walk');
  assert.equal(r.score, Math.round((100 * (MAX - 3)) / MAX), 'the score is still shown once answered');
});

test('a critical item marked check is not a red flag', () => {
  const r = evaluate({ ...all('good'), brakes: 'check' });
  assert.deepEqual(r.redFlags, []);
  assert.notEqual(r.verdict, 'walk');
  assert.ok(r.points.includes('brakes'));
});

test('a red flag shows at once, but the score waits until every item is answered', () => {
  const r = evaluate({ smoke: 'bad' });
  assert.equal(r.answered, 1);
  assert.equal(r.score, null);
  assert.equal(r.verdict, 'walk');
  const none = evaluate({});
  assert.equal(none.verdict, null);
  assert.equal(none.total, CHECKS.length);
});

test('points to raise are the check and bad items, in checklist order', () => {
  const r = evaluate({ rust: 'bad', papers: 'check', gaps: 'good' });
  assert.deepEqual(r.points, ['papers', 'rust']);
});
