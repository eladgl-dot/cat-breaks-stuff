// Checks the automatic quality drop in a hidden Edge or Chrome:  node tools/check_quality.mjs
// "pace" holds the game to a chosen frame rate. "cpu" makes the whole browser that many times slower. "soft" draws without a graphics card.
import { check, done, wait } from './browser.mjs';
const last = a => a[a.length - 1];
// a set pace is light work, so these run side by side
await Promise.all([
  check('touch screen starts one step down', { touch: true }, async g => { const r = g.show(await g.watch(3)); g.need(r[0].tier === 1, 'did not start at q1'); }),
  check('20 fps goes down one step at a time, to the lightest, and stays there', {}, async g => { await g.pace(20); const r = g.show(await g.watch(12)); g.need(r[0].tier === 0, 'dropped at once'); g.need(r.every((x, i) => !i || x.tier - r[i - 1].tier <= 1 && x.tier >= r[i - 1].tier), 'skipped a step or went back'); g.need(last(r).tier === 3, 'did not reach q3'); g.need(last(r).dpr < .8, 'picture did not get smaller'); await g.shot('lightest'); }),
  check('steady 30 fps is left alone (screens locked to 30)', {}, async g => { await g.pace(30); const r = g.show(await g.watch(9)); g.need(last(r).tier === 0, 'dropped at 30 fps'); }),
  check('a two-second hiccup does not drop', {}, async g => { await g.watch(2); await g.pace(15); await g.watch(2); await g.pace(0); const r = g.show(await g.watch(5)); g.need(last(r).tier === 0, 'dropped after a hiccup'); }),
  check('2 fps still drops', {}, async g => { await g.pace(2); const r = g.show(await g.watch(10)); g.need(last(r).tier > 0, 'never dropped: very slow frames are not counted'); }),
]);
// these measure real speed, so each runs alone
await check('fast PC keeps the best quality', {}, async g => { const r = g.show(await g.watch(5)); g.need(last(r).tier === 0, 'dropped on a fast PC'); });
await check('no graphics card: drops for real and gets faster', { soft: true }, async g => { const r = g.show(await g.watch(12)); g.need(last(r).tier > 0, 'did not drop'); const at = t => { const f = r.filter(x => x.tier === t && x.fps > 0).map(x => x.fps); return f.length ? f.reduce((a, b) => a + b) / f.length : 0; }; g.need(at(last(r).tier) > at(0), 'no faster after the drop'); await g.shot('software'); });
await check('slow processor and a big mess: drops, and the game keeps working in every room', { touch: true }, async g => {
  await g.cpu(20); await g.run(`(() => { let n = 0; const go = () => { const e = [...__g.room.ents].filter(e => e.item && !e.shard && e.type !== 'fixed')[0]; if (e && n++ < 14) { __g.ruin(e); setTimeout(go, 500); } }; go(); })()`);
  const r = g.show(await g.watch(14)); g.need(last(r).tier > 1, 'did not drop'); await g.shot('mess');
  const q = last(r).tier; await g.cpu(1); for (const room of ['kitchen', 'park', 'living']) { await g.run(`__g.travel('${room}')`); await wait(2500); g.need(await g.run('__g.here') === room, 'did not reach ' + room); g.need(await g.run('__g.tier') >= q && await g.run('__g.room.low'), room + ' forgot the lower quality'); await g.shot('low-' + room); } });
done();
