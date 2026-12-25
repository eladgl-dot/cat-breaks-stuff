// The playground, outside.
import * as T from '../vendor/three.js';
import { V, R, CD, at, wallMatrix, part, meshOf, WALLS, WIDE } from './room.js';
import './things.js';
import './wares.js';
import { slab, both } from './things.js';
export const PARK = {
  light: { back: '#9fd8f2', sky: '#e6f4ff', ground: '#86a860', sun: '#fff0cc', at: [-16, 40, 14], far: 95, view: 260 },
  look: { claw: ['#4d7f3a', '#8a6a3a'], crack: ['#5a4426', '#6b4a2a'], dust: ['#8bca6d', '#e9cfa6'], chips: ['#74b559', '#e9cfa6'], rubble: [['#7a5a34', '#8bca6d', '#5a4426'], ['#fff3e2', '#e9cfa6', '#c98f58']], hole: ['#9c8452', '#ffffff'], floorBreak: 'squish' },
  kinds: ['ball', 'bucket', 'balloon', 'balloon', 'melon', 'gnome', 'plant', 'block', 'shovel', 'pitcher', 'mug', 'flowers', 'fruit', 'cake', 'ball', 'toast', 'plate'],
  build(room, { tx, deco, flat, place, opening }) {
    const it = (n, ...a) => room.item(n, ...a), g0 = .06, X = V(1, 0, 0), BACK = V(0, 0, -1), sph = (r, n = 12) => new T.SphereGeometry(r, n, n * .75 | 0);
    const grass = tx(256, 256, g => { g.fillStyle = '#7fc063'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 520; i++) { g.fillStyle = i % 2 ? '#74b559' : '#8bca6d'; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 8); } }, 22, 22), fg = new T.Group(), fl = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshStandardMaterial({ map: grass, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fg.add(fl);
    room.floor = room.add({ name: 'room', type: 'fixed', blank: true, floor: true, marks: 140, mesh: fg, pos: V(), friction: .95, cols: [at(CD.cuboid(40, 1, 40), 0, -.95, 0)] }); fg.userData.film = { size: [56, 56], cell: .2, at: V(0, .1, 0), ux: X, uy: BACK, open: {} };
    // hills, trees and clouds far away: only a picture
    const far = []; for (const [a, d, r] of [[-.5, 100, 40], [.2, 105, 48], [1, 100, 36], [1.8, 100, 44], [2.6, 105, 40], [3.4, 100, 46], [4.2, 104, 38], [5, 100, 44]]) far.push(part(sph(r, 28), r % 8 ? '#8fcb7a' : '#83c06f', Math.sin(a) * d, -r * .55, -Math.cos(a) * d));
    for (const [a, d, h, c] of [[-.62, 42, 9, '#5fae58'], [.25, 37, 10, '#6cba5c'], [.85, 43, 8, '#4f9f55'], [1.9, 40, 10, '#5fae58'], [2.7, 38, 8, '#6cba5c'], [3.5, 42, 11, '#4f9f55'], [4.3, 38, 9, '#5fae58']]) { const x = Math.sin(a) * d, z = -Math.cos(a) * d; far.push(part(new T.CylinderGeometry(.8, 1.1, h, 10), '#8a5a3a', x, h / 2, z)); for (const [p, q, r] of [[0, 2, 4.4], [2.6, .6, 3.2], [-2.6, .8, 3.2], [.4, 4.6, 3]]) far.push(part(sph(r, 14), c, x + p * Math.cos(a), h + q, z + p * Math.sin(a))); }
    const hills = flat(meshOf(far)); room.root.add(hills);
    const puffs = []; for (const [a, y] of [[-.45, 44], [.15, 50], [.6, 40], [1.5, 48], [2.4, 42], [3.2, 50], [4.1, 44], [5, 49]]) for (const [p, q, r] of [[0, 0, 5], [5.5, -.6, 4], [-5, -.8, 3.6], [1.5, 2.4, 4]]) { const s = sph(r, 14); s.scale(1, .7, 1); puffs.push(part(s, '#ffffff', Math.sin(a) * 96 + p * Math.cos(a), y + q, -Math.cos(a) * 96 + p * Math.sin(a))); }
    room.root.add(new T.Mesh(T.mergeGeometries(puffs), new T.MeshBasicMaterial({ color: '#ffffff' })));
    // the fence is real, above it an unseen wall keeps things inside
    for (let i = 0; i < WALLS; i++) { room.M = wallMatrix[i]; room.add({ name: 'edge', type: 'fixed', ghost: true, sky: true, bounce: .5, pos: V(), cols: [at(CD.cuboid(WIDE / 2 + 1, 40, 1), 0, 30, -1)] }); room.add({ name: 'edge', type: 'fixed', ghost: true, pos: V(), cols: [at(CD.cuboid(7.5, 40, .5), 0, 30, 10.4)] }); room.fence(i); for (const x of [-8.6, 8.2]) room.bloom(x + R(-.5, .5), 1.6 + R(0, .8)); }
    room.M = null; room.add({ name: 'edge', type: 'fixed', ghost: true, sky: true, pos: V(), cols: [at(CD.cuboid(40, 1, 40), 0, 27, 0)] });
    // tap the sun and it becomes the moon
    { const m = new T.Mesh(new T.SphereGeometry(5, 28, 20), new T.MeshBasicMaterial({ color: '#ffd94f' })); m.userData.moon = '#f3f0dc'; room.add({ name: 'sun', type: 'fixed', marks: 1, mesh: m, pos: V(Math.sin(.42) * 88, 27, -Math.cos(.42) * 88), cols: [CD.ball(6)], r: 5, h: 10, tap: g => g.night() }); }
    // 0: slide
    room.M = wallMatrix[0]; room.slide(-1.6); it('ball', -5.2, 8.5, 4.6); it('bucket', 5.6, g0, 7.6); it('gnome', -8, g0, 5, .3); it('ball', 1.4, g0, 7.8);
    // 1: swings
    room.M = wallMatrix[1]; room.swings(0);
    // 2: picnic
    room.M = wallMatrix[2]; room.lantern(-8.6, 2.6); place(room.picnic(0)); const d = 6.08; it('pitcher', -1.2, d, 2.6); it('mug', 1, d, 3.6, .4); it('mug', -3, d, 3.8, 2); it('plate', 3.6, d, 3.4); it('toast', 3.6, d + .3, 3.4, 1.3); it('cake', 1.8, d, 1.8); it('melon', -4.2, d, 2); for (const [x, y] of [[-6.8, 8], [-6, 10], [6.6, 8.6], [7.2, 10.4]]) it('balloon', x, y, 3); it('bin', 7.8, g0, 4.6);
    // 3: tree
    room.M = wallMatrix[3]; room.tree(-1.5); it('gnome', 4.6, g0, 4, -.3); it('gnome', 6.4, g0, 4.6, -.4); it('plant', -6.6, g0, 4.6); it('melon', 2.2, g0, 6.6);
    // 4: climbing bars
    room.M = wallMatrix[4]; room.lantern(-8.8, 2); room.bars(0); it('ball', 2, 10.6, 4.4); it('block', -7, g0, 4.6); it('block', -7, 1.31, 4.6); it('bucket', 7, g0, 5);
    // 5: roundabout
    room.M = wallMatrix[5]; room.spinner(0); it('ball', 6.6, g0, 4); it('block', 2, 1.6, 5.4); it('gnome', -6.8, g0, 3.6, .3);
    // 6: seesaw in front of the garage
    room.M = wallMatrix[6]; room.add({ name: 'house', type: 'fixed', heavy: true, pan: true, marks: 40, hp: 1e9, ...both([slab(18, 19, 1.2, '#d98a63', 0, 9.5, .6, .2), slab(20, 1, 3.4, '#a9583f', 0, 19.3, 1, .1)]), pos: V(0, 0, 0), r: 2, h: 19, sound: 'big' }); opening(14.8, 14.6, 1.26); room.roller(1.8); room.seesaw(0, 5.2); it('bucket', 2.8, 2.9, 5.2); it('ball', -6.8, g0, 4); it('plant', 6.8, g0, 3.4); it('flowers', 5, g0, 3);
    // 7: sandbox
    room.M = wallMatrix[7]; room.lantern(8.4, 2.4); room.sandbox(0); it('castle', -1.6, .78, 4.6); it('bucket', 2.4, .78, 4, .4, '#e8543f'); it('bucket', 3.6, .78, 6.2, 1); it('shovel', -3.8, .78, 6.6, .3); it('ball', 3, .78, 3);
  }
};
