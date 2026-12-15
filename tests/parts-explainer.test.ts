import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, VIEW_H, VIEW_W, place } from '../src/features/parts-explainer/logic';
import { strings } from '../src/features/parts-explainer/strings';

test('every part id is unique', () => {
  assert.equal(new Set(PARTS.map((p) => p.id)).size, PARTS.length);
});

test('every tap target and leader end sits inside the drawing', () => {
  for (const p of PARTS) {
    assert.ok(p.x >= 0 && p.x <= VIEW_W && p.y >= 0 && p.y <= VIEW_H, `${p.id} target`);
    assert.ok(p.tx >= 0 && p.tx <= VIEW_W && p.ty >= 0 && p.ty <= VIEW_H, `${p.id} leader`);
  }
});

test('tap targets do not overlap on a 390px phone (at least 40px between centres)', () => {
  const px = 350 / VIEW_W; // drawing width on a phone (350px), in CSS pixels per unit; height scales the same way
  for (let i = 0; i < PARTS.length; i++) {
    for (let j = i + 1; j < PARTS.length; j++) {
      const d = Math.hypot(PARTS[i].x - PARTS[j].x, PARTS[i].y - PARTS[j].y) * px;
      assert.ok(d >= 40, `${PARTS[i].id} and ${PARTS[j].id} are ${Math.round(d)}px apart`);
    }
  }
});

test('every part has copy in both languages, with the same keys', () => {
  for (const p of PARTS) {
    for (const lang of ['en', 'ar'] as const) {
      const c = strings[lang].parts[p.id as keyof typeof strings.en.parts];
      assert.ok(c, `${lang} ${p.id}`);
      assert.ok(c.name && c.does && c.when, `${lang} ${p.id} has all three texts`);
    }
  }
  assert.equal(Object.keys(strings.ar.parts).length, Object.keys(strings.en.parts).length);
});

test('placement is a percentage of the drawing', () => {
  const p = place({ id: 'x', x: 300, y: 160, tx: 0, ty: 0 });
  assert.equal(p.left, 50);
  assert.equal(p.top, 50);
});
