import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs'; import { ROOMS, DOORS, beyond, arrival, doorPicture } from '../site/js/house.js';
test('every door leads back to where you came from', () => { for (const [a, i] of DOORS) { const d = beyond(a, i), back = beyond(d.to, d.wall); assert.deepEqual(back, { to: a, wall: i }); } });
test('no wall has two doors', () => { const all = DOORS.flatMap(([a, i, b, k]) => [a + i, b + k]); assert.equal(new Set(all).size, all.length); });
test('every room can be reached on foot from every other', () => { for (const from of ROOMS) { const seen = new Set([from]); for (const r of seen) for (let w = 0; w < 8; w++) { const d = beyond(r, w); if (d) seen.add(d.to); } assert.equal(seen.size, ROOMS.length, from); } });
test('you arrive with the door behind you', () => assert.equal(arrival({ to: 'kitchen', wall: 4 }), 0));
test('a wall without a door leads nowhere', () => { assert.equal(beyond('living', 0), undefined); assert.equal(doorPicture('living', 0), undefined); });
test('every doorway has its picture', () => { for (const [a, i, b, k] of DOORS) for (const [r, w] of [[a, i], [b, k]]) { const f = new URL('../site/' + doorPicture(r, w), import.meta.url); assert.ok(existsSync(f), doorPicture(r, w)); } });
