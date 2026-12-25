// The bathroom.
import * as T from '../vendor/three.js';
import { V, R, wallMatrix, part, meshOf, rbox } from './room.js';
import { slab, cyl, sph, tor } from './things.js';
import './wares.js';
const WHITE = '#fbf8f1', TEAL = '#4f8f8b', OAK = '#c98f58', YEL = '#f7c948', RED = '#e8543f', BLUE = '#5b9fc4', PINK = '#e67c99', CREAM = '#fff3e2';
export const BATH = {
  light: { back: '#a9d3dc', sky: '#fff6ea', ground: '#9fb8ba', sun: '#ffeccb', at: [-4, 26.4, 3], far: 60, view: 90 },
  look: { claw: ['#5f8f88', '#7fa9b0'], crack: ['#4a6f6a', '#5f8890'], dust: ['#e8f2f2', '#ffffff'], chips: ['#a9d3dc', '#ffffff'], rubble: [['#a9d3dc', '#ffffff', '#7fb3c0'], ['#ffffff', '#a9d3dc', '#a9583f']], hole: ['#cfe0dc', '#ffffff'], floorBreak: 'plaster' },
  kinds: ['duck', 'duck', 'bottle', 'bottle', 'soap', 'soap', 'tp', 'tp', 'cloth', 'toothbrush', 'brushcup', 'dryer', 'boat', 'plunger', 'ball', 'plant', 'bucket'],
  build(room, { tx, ring, deco, flat, place, rug, board, win, hung, stool, doorway, lightSwitch }) {
    const it = (n, ...a) => room.item(n, ...a), g0 = .06;
    ring(new T.MeshStandardMaterial({ map: tx(256, 256, c => { c.fillStyle = '#eef3f1'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#7fb3c0'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); c.strokeStyle = '#ffffff88'; c.lineWidth = 5; c.strokeRect(0, 0, 128, 128); c.strokeRect(128, 128, 128, 128); }, 14, 14), roughness: .35 }),
      new T.MeshStandardMaterial({ map: tx(1024, 1024, c => { c.fillStyle = '#cfe6ea'; c.fillRect(0, 0, 1024, 1024); const y0 = 1024 * (1 - 11 / 27); c.fillStyle = '#7fb8c4'; c.fillRect(0, y0, 1024, 1024); c.strokeStyle = '#ffffffaa'; c.lineWidth = 5; for (let x = 0; x <= 10; x++) { c.beginPath(); c.moveTo(x * 102.4, y0); c.lineTo(x * 102.4, 1024); c.stroke(); } for (let y = 1024; y > y0; y -= 84) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } c.fillStyle = YEL; c.fillRect(0, y0 - 16, 1024, 20); }, 1, 1), roughness: .5 }), '#eef6f6');
    // 0: sink and mirror
    room.M = wallMatrix[0]; deco(flat(meshOf([rug(7.6, .03, TEAL), rug(6.4, .05, '#fdf4e3')]))); room.sink(0); room.mirror(0, 13); room.sconce(-5.2, 14.6); room.sconce(5.2, 14.6);
    room.faucet(0, 5.5, .9, { from: [0, 8.1, 2.5], down: 1.9, fill: 6, pool: { w: 4.1, d: 4.1, y0: 5.95, y1: 6.5, x: 0, z: 3 }, rim: [0, 6.3, 5.3, 3.4] }).mount = 'sink';
    const s = 5.47; it('brushcup', -4.2, s, 2.4); it('toothbrush', -3.9, s, 4.2, .4, RED); it('toothbrush', -4.4, s, 3.5, -.3, '#3fa45b'); it('bottle', 3.4, s, 1.7, 0, PINK); it('bottle', 4.8, s, 2.2, 0, '#8a4fc7'); it('soap', 3.3, s, 4); it('dryer', -4.3, s, 1.3, .4); it('duck', 4.7, s, 3.9, -.5);
    // 1: bath tub
    room.M = wallMatrix[1]; room.tub(-.4); const f = room.faucet(4.6, 5.1, 1.5, { from: [4.6, 7.1, 2.7], down: 2, fill: 9, pool: { w: 11.4, d: 4.5, y0: 3.7, y1: 5.15, x: -.4, z: 3.9, start: .55 }, rim: [-.4, 5.1, 7, 9] }); f.mount = 'tub';
    { const foam = meshOf(Array.from({ length: 26 }, (_, i) => part(sph(R(.35, .8), 10), '#ffffff', Math.cos(i * 2.4) * 4.6 * Math.sqrt(i / 26), R(-.1, .25), Math.sin(i * 2.4) * 1.6 * Math.sqrt(i / 26)))); foam.children[0].castShadow = false; f.pool.add(foam); }
    it('duck', -2.4, 4.6, 4.4, 0, YEL); it('duck', 1.4, 4.6, 3.6, .6, PINK); it('duck', -.6, 4.6, 4.8, 2.4, '#8fd0e6'); it('boat', 3, 4.6, 4.2, .5);
    deco(flat(meshOf([slab(12, .25, .25, '#c9d3d6', -2.4, 18.4, 2.1, .1)[0]]))); for (let i = 0; i < 7; i++) room.strip(-8.2 + i * .98, 12.3, 2.1, i % 2 ? '#f2b84b' : '#fdf4e3'); room.ledge(3.4, 10.4, 6); ['#3fa45b', '#f28c28', BLUE, '#8a4fc7'].forEach((c, i) => it('bottle', 1.4 + i * 1.35, 10.6, 1.4, 0, c));
    // 2: window and laundry
    room.M = wallMatrix[2]; win(0); it('basket', -6, g0, 3.4); [RED, BLUE, YEL].forEach((c, i) => it('cloth', -6 + (i - 1) * .3, 1 + i * .8, 3.4, i, c)); it('cloth', -2.6, g0, 5.6, .6, PINK); it('duck', 1, g0, 6, .3); room.plant(6.2, g0, 3.6, 0, true).item = true; it('boat', 3.4, g0, 5.4, 1);
    // 3: towels
    room.M = wallMatrix[3]; place(null, board('#e9c79a', '#c98f58')); [-5.4, -2.9, -.4].forEach((x, i) => [0, 1, 2].forEach(k => it('cloth', x, 13 + k * .72, 1.6, 0, [RED, WHITE, TEAL, YEL, BLUE][(k + i) % 5]))); it('bottle', 2.2, 13, 1.6); it('tp', 3.9, 13, 1.6); it('tp', 5.7, 13, 1.6); room.heater(0); room.towel(-5, 8.4, PINK); room.towel(5, 8.4, YEL); it('plunger', 7.4, g0, 3.4);
    // 4: door to the living room
    room.M = wallMatrix[4]; doorway('#f2b84b', '#dfa337'); lightSwitch(5.2, 8.4); hung(-7, 13, 4); deco(flat(meshOf([part(rbox(6, .1, 3, .04), PINK, 0, .08, 3.4)]))); it('robot', -5.6, g0, 7.4); room.pendant(0, 19, 6, BLUE);
    // 5: shower
    room.M = wallMatrix[5]; room.shower(0); it('bottle', -2.8, .8, 1.4); it('soap', 2.4, .8, 3.4); it('duck', -2.2, .8, 4.6);
    // 6: washing machine
    room.M = wallMatrix[6]; win(3.4); room.washer(-4.6); it('basket', 6.8, g0, 3.2); it('cloth', 6.8, 1, 3.2, 0, TEAL); it('bottle', -6, 6.1, 2.6, 0, BLUE); it('cloth', -3.6, 6.1, 2.8, .2, CREAM); it('scale', 1.4, g0, 4.6); it('ball', 4, g0, 6);
    // 7: toilet
    room.M = wallMatrix[7]; room.toilet(0); it('tp', 4.4, 6.8, 1.2, 0, true); [0, 1, 2].forEach(i => it('tp', -4.6, g0 + i * 1.5, 2.4)); it('tp', -6.4, g0, 2.8); hung(-2.6, 14, 1); hung(2.6, 14.6, 5); it('plunger', -2.9, g0, 2.6); it('flowers', 0, 7.8, 1.3);
  }
};
