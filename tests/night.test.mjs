import test from 'node:test'; import assert from 'node:assert/strict'; import { nearest } from '../site/js/night.js';
const at = (...l) => l.map(a => ({ a }));
test('the lamps in front of the player get the light', () => assert.deepEqual(nearest(at(0, 1, 2, 3), 0, 2).map(l => l.a), [0, 1]));
test('it works across the back of the room', () => assert.deepEqual(nearest(at(3.1, -3.1, 0), Math.PI, 2).map(l => l.a).sort(), [-3.1, 3.1]));
test('fewer lamps than lights is fine', () => assert.equal(nearest(at(1), 0, 4).length, 1));
