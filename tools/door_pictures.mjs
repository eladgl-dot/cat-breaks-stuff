// Takes the pictures seen through the open doors, and the small ones on the map. Run after changing how a room looks:  node tools/door_pictures.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DOORS, ROOMS, arrival } from '../site/js/house.js';
import { open, close } from './browser.mjs';
const img = f => fileURLToPath(new URL('../site/img/' + f, import.meta.url)), views = [...DOORS.flatMap(([a, i, b, k]) => [{ to: b, wall: k }, { to: a, wall: i }]).map(d => [d.to, arrival(d), 360, 640, `door-${d.to}-${arrival(d)}.jpg`]), ...ROOMS.map(r => [r, 0, 480, 304, r + '.jpg'])];
await Promise.all(ROOMS.map(room => open({}, async g => { await g.go(room); await g.run(`document.querySelectorAll('#hud,#tip,#fps').forEach(e => e.style.display = 'none'); __g.paw.hand.visible = __g.paw.arm.visible = false`);
  for (const [r, wall, w, h, file] of views) if (r === room) { await g.size(w, h); await g.look(wall); writeFileSync(img(file), Buffer.from((await g.send('Page.captureScreenshot', { format: 'jpeg', quality: 72, ...(!file.startsWith('door') && { clip: { x: 0, y: 0, width: w, height: h, scale: .5 } }) })).data, 'base64')); } })));
close(); console.log(views.length + ' pictures');
