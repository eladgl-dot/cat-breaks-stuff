// The kitchen.
import * as T from '../vendor/three.js';
import { V, wallMatrix, part, meshOf, rbox, WIDE } from './room.js';
import './things.js';
import './wares.js';
export const KITCHEN = {
  light: { back: '#efc27a', sky: '#fff1dc', ground: '#b0785a', sun: '#ffe3b8', at: [-4, 26.4, 3], far: 60, view: 90 },
  look: { claw: ['#5f8f88', '#b98a4a'], crack: ['#4a6f6a', '#8a6a3a'], dust: ['#e8e2d2', '#fdf4e3'], chips: ['#8fc0b8', '#f2c878'], rubble: [['#8fc0b8', '#f4ead6', '#6fa39b'], ['#fdf4e3', '#f2c878', '#a9583f']], hole: ['#cfe0dc', '#ffffff'], floorBreak: 'plaster' },
  kinds: ['mug', 'plate', 'tin', 'pot', 'toast', 'egg', 'egg', 'milk', 'cake', 'fish', 'jar', 'blender', 'teapot', 'fruit', 'pin', 'pan', 'bowl', 'toaster'],
  build(room, { tx, ring, deco, flat, place, rug, board, win, hung, doorway, lightSwitch }) {
    const t = 6.12, s = 13, d = 6.075, it = (n, ...a) => room.item(n, ...a);
    ring(new T.MeshStandardMaterial({ map: tx(256, 256, g => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8fc0b8'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = '#00000018'; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }, 10, 10), roughness: .45 }),
      new T.MeshStandardMaterial({ map: tx(1024, 1024, g => { g.fillStyle = '#f2c878'; g.fillRect(0, 0, 1024, 1024); const y0 = 1024 * (1 - 12.8 / 27); g.fillStyle = '#fdf4e3'; g.fillRect(0, y0, 1024, 1024); g.strokeStyle = '#e6d3b4'; g.lineWidth = 4; for (let x = 0; x <= 8; x++) { g.beginPath(); g.moveTo(x * 128, y0); g.lineTo(x * 128, 1024); g.stroke(); } for (let y = 1024; y > y0; y -= 101) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } g.fillStyle = '#e8765a'; g.fillRect(0, y0 - 14, 1024, 18); }, 1, 1), roughness: .6 }), '#fbeed3');
    // 0: sink and shelf
    room.M = wallMatrix[0]; deco(flat(meshOf([rug(7.6, .03, '#e8765a'), rug(6.4, .05, '#fff3e2')]))); place(room.counter(17, 0), board('#b87440', '#8a5a3a')); room.faucet(-1, t, 1.2, { from: [-1, 8.4, 2.6], down: 2.2, fill: 6, pool: { w: 4.4, d: 2.6, y0: 6.02, y1: 6.24, x: -1, z: 2.9 }, rim: [-1, 6.1, 5.6, 5] }).mount = 'counter';
    it('mug', -7, t, 2.4, 2); it('mug', -5.2, t, 3.6, .4); it('toaster', 3.3, t, 2.8); [0, .31, .62].forEach(y => it('plate', 6.7, t + y, 3)); it('pin', -5.6, t, 1.4, .1);
    ['#e8765a', '#fff3e2', '#4f8f8b', '#f2b84b', '#d8577a'].forEach((c, i) => { room.tin(-5.6 + i * 2.8, s, 1.6, 0, c).item = true; });
    [-3.6, -1.2, 1.2, 3.6].forEach((x, i) => { room.next = { type: 'fixed', loose: true, light: true, item: true }; room[i % 2 ? 'pan' : 'ladle'](x, 9.6, .5); });
    // 1: stove
    room.M = wallMatrix[1]; const st = room.stove(-3.2); room.hood(-3.2, 17.6, 2.1); room.pot(-5.15, 6.13, 2.9, 0, '#e8543f').item = true; room.pot(-1.25, 6.13, 2.9, 0, '#2f7fd1').item = true; it('lid', -1.25, 7.84, 2.9);
    place(room.counter(6, 4.4)); it('microwave', 3.6, t, 2.4); it('blender', 6.4, t, 3.4); win(5.6);
    // 2: dinner table
    room.M = wallMatrix[2]; place(room.dinner(0)); room.chair(-7.6, 4.6, .9); room.chair(7.6, 4.6, -.9); it('cake', 0, d, 3); it('plate', -3.4, d, 4); it('plate', 3.4, d, 4); it('toast', -3.4, d + .25, 4, 1.2); it('mug', -2, d, 1.6); it('milk', 2.2, d, 1.8, .3); it('teapot', 4.4, d, 1.9); it('fish', 3.4, d + .3, 4, .2); it('egg', -4.6, d, 2.4); it('egg', -4, d, 2); hung(-4, 13.6, 2); hung(0, 14.4, 5); hung(4, 13.6, 3); room.pendant(0, 18.6, 4, '#e8765a');
    // 3: door to the garage
    room.M = wallMatrix[3]; doorway('#5b9fc4', '#4a8bb0'); it('mouse', -2, .06, 7.4); room.plant(-7, .06, 3.6, 0, true).item = true; it('bin', 6.8, .06, 3.6); it('ball', 2, .06, 5); it('broom', -4.8, .06, 1);
    // 4: door to the living room
    room.M = wallMatrix[4]; doorway('#e8765a', '#d2603f'); lightSwitch(5.2, 8.4); it('clock', 6.8, 14, .25); hung(-7, 13, 6); deco(flat(meshOf([part(rbox(6, .1, 3, .04), '#4f8f8b', 0, .08, 3.4)]))); it('yarn', 6.6, .06, 5);
    // 5: washing machine and shelf
    room.M = wallMatrix[5]; const wash = room.washer(-4); place(room.counter(6, 4)); room.desks[5].shelf = board('#b87440', '#8a5a3a'); it('tin', -5.4, 6.1, 2.6); it('milk', -2.8, 6.1, 2.6); it('bowl', 3, t, 2.9); [[2.6, 2.7], [3.5, 2.7], [3, 3.5]].forEach(a => it('fruit', a[0], t + .35, a[1])); it('jar', 6, t, 2.6); it('jar', -5.6, s, 1.6); it('teapot', -2.4, s, 1.6); it('vase', 1, s, 1.6); it('mug', 3.4, s, 1.6); it('plant', 5.6, s, 1.5);
    // 6: dresser with dishes
    room.M = wallMatrix[6]; room.dresser(0); [['tin', 'milk', 'tin', 'milk'], ['jar', 'tin', 'jar', 'tin'], ['mug', 'teapot', 'mug'], ['mug', 'jar', 'mug', 'jar']].forEach((row, r) => row.forEach((n, i) => it(n, (i - (row.length - 1) / 2) * (row.length === 3 ? 2.95 : 1.95), [.54, 4.24, 7.64, 10.64][r], 1.5, n === 'mug' ? 1.2 : 0))); it('flowers', -2, 13.64, 1.5); it('piggy', 2, 13.64, 1.5); room.chair(-7.4, 3.8, .5); room.plant(7.2, .06, 3.6, 0, true).item = true;
    // 7: fridge
    room.M = wallMatrix[7]; room.fridge(2.4); room.sconce(8.6, 15); room.chair(-6.2, 3.6, .3); it('yarn', -6.2, 3.9, 3.7); hung(-6, 13, 4);
  }
};
