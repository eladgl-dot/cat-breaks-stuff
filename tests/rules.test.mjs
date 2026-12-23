import test from 'node:test'; import assert from 'node:assert/strict'; import { Rules, throwVelocity } from '../site/js/rules.js';
test('points grow with a combo and the combo runs out', () => { const r = new Rules();
  assert.equal(r.event('break', 100, 0).points, 100); assert.equal(r.event('break', 100, 500).points, 200); assert.equal(r.event('break', 100, 5000).points, 100); assert.equal(r.mess, 400); });
test('spills add points but do not touch the combo', () => { const r = new Rules(); r.event('break', 10, 0); assert.equal(r.event('spill', 5, 100).points, 5); assert.equal(r.event('break', 10, 200).combo, 2); });
test('a gentle release is not a throw', () => assert.deepEqual(throwVelocity({ x: 2, y: 1 }), { x: 2, y: 1, z: 0 }));
test('a throw is faster than the finger, and capped', () => { const a = throwVelocity({ x: 20, y: 0 }); assert.ok(a.x > 25); assert.ok(throwVelocity({ x: 900, y: 0 }).x <= 62.001); });
test('throwing up goes to the wall, throwing down comes forward', () => { assert.ok(throwVelocity({ x: 0, y: 30 }).z < -10); assert.ok(throwVelocity({ x: 0, y: -30 }).z > 5); });
