import test from 'node:test'; import assert from 'node:assert/strict'; import { NEWS, newsState, versionOf } from '../site/js/news.js';
test('a new player is not shown old news', () => assert.deepEqual(newsState(null, false, '2026-12-25'), { told: '2026-12-25', read: '2026-12-25', open: false }));
test('someone who played before this window existed sees it', () => assert.equal(newsState(null, true, '2026-12-25').open, true));
test('it opens once per update', () => { const a = newsState({ told: '2026-12-24', read: '2026-12-24' }, true, '2026-12-25'); assert.equal(a.open, true); assert.equal(newsState(a, true, '2026-12-25').open, false); });
test('news that was told but not read stays marked as new', () => assert.ok(newsState({ told: '2026-12-25', read: '2026-12-24' }, true, '2026-12-25').read < '2026-12-25'));
test('the version is shown only on the entry it came with', () => { assert.equal(versionOf({ date: '2026-12-25' }, '2026.12.25-1430'), '2026.12.25-1430'); assert.equal(versionOf({ date: '2026-12-25' }, '2026.12.28-0900'), ''); });
test('entries are newest first, one per date, with the same lines in both languages', () => { NEWS.forEach((n, i) => { assert.match(n.date, /^\d{4}-\d\d-\d\d$/); assert.ok(!i || n.date < NEWS[i - 1].date); assert.equal(n.he.length, n.en.length); assert.ok(n.he.length > 0); }); });
