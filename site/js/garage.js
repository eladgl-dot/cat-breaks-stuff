// The garage.
import * as T from '../vendor/three.js';
import { V, R, wallMatrix, part, meshOf, rbox } from './room.js';
import { slab, cyl, sph, tor } from './things.js';
import './wares.js';
const DARK = '#2d3439', RED = '#e8543f', YEL = '#f7c948', BLUE = '#2f7fd1', GRN = '#3fa45b', ORG = '#f28c28', PURPLE = '#8a4fc7';
export const GARAGE = {
  light: { back: '#8f979c', sky: '#fff0dc', ground: '#8a7f74', sun: '#ffe0ac', at: [-4, 26.4, 3], far: 60, view: 90 },
  look: { claw: ['#5a6468', '#8d8478'], crack: ['#3f474b', '#6a6258'], dust: ['#cfd3d2', '#d9cdb8'], chips: ['#a7acac', '#d9cdb8'], rubble: [['#a7acac', '#8d9292', '#c3c6c4'], ['#d9cdb8', '#a9583f', '#bfb29c']], hole: ['#8d9292', '#ffffff'], floorBreak: 'plaster' },
  kinds: ['paint', 'paint', 'carton', 'carton', 'hammer', 'spanner', 'driver', 'tape', 'bolt', 'tyre', 'cone', 'helmet', 'extinguisher', 'drill', 'toolbox', 'wateringcan', 'bowlball', 'radio', 'ball'],
  build(room, { tx, ring, deco, flat, place, win, hung, doorway, opening, lightSwitch }) {
    const it = (n, ...a) => room.item(n, ...a), g0 = .06, hang = (k, x, y, z = .75, c) => room.tools(k, x, y, z, c, true);
    ring(new T.MeshStandardMaterial({ map: tx(512, 512, c => { c.fillStyle = '#a3a8a7'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? '#9a9f9e' : '#adb2b0'; c.fillRect(Math.random() * 512, Math.random() * 512, 4, 4); } c.fillStyle = '#6d727155'; for (const [x, y, r] of [[120, 160, 50], [150, 180, 34], [380, 370, 44]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = '#868b8a'; c.lineWidth = 4; c.strokeRect(0, 0, 512, 512); }, 4, 4), roughness: .85 }),
      new T.MeshStandardMaterial({ map: tx(512, 1024, c => { c.fillStyle = '#ecdcc0'; c.fillRect(0, 0, 512, 1024); c.fillStyle = '#c96f4a'; c.fillRect(0, 700, 512, 324); c.fillStyle = '#e6b9a0'; for (let y = 0; y < 9; y++) { c.fillRect(0, 700 + y * 36, 512, 4); for (let x = 0; x < 6; x++) c.fillRect(x * 86 + (y % 2) * 43, 700 + y * 36, 4, 36); } }, 2, 1), roughness: .9 }), '#d9cdb8');
    // 0: workbench under a wall of tools
    room.M = wallMatrix[0]; place(room.bench(0)); room.pegboard(0, 13.4); hang('hammer', -6.2, 13.4); [-4.4, -3.2, -2].forEach(x => hang('spanner', x, 13.4)); [RED, YEL, BLUE, GRN].forEach((c, i) => hang('driver', -.6 + i * .85, 13.6, .75, c)); hang('saw', 5.1, 14.8); hang('tape', 5.6, 12.1);
    const t = 6.12; it('toolbox', -5.4, t, 3); it('paint', -2.6, t, 2.2, 0, YEL); it('paint', -.4, t, 2.4, 0, BLUE); it('paint', -1.5, t + 1.92, 2.3, 0, RED); it('radio', 2.4, t, 1.8); it('drill', 5.2, t, 3.8, .3); it('helmet', 6.6, t, 1.8); it('bolt', 1.4, t, 4.4); it('bolt', 2.6, t, 4.8); it('hammer', 3.6, t, 4.4);
    it('carton', -4.6, 1.88, 3.2, 0, 2.7); it('paint', -1.2, 1.88, 3.2, 0, GRN); it('paint', 1.2, 1.88, 3.2, 0, ORG); it('tyre', 4.4, 1.88, 3); room.pendant(0, 19.4, 5, GRN);
    // 1: garden tools
    room.M = wallMatrix[1]; deco(flat(meshOf([slab(12, .6, .4, '#a86c40', -2.6, 11.6, .3)[0]]))); it('leafrake', -7.6, g0, 1.2); it('spade', -5, g0, 1.2); it('fork', -2.6, g0, 1.2); it('broom', -.4, g0, 1.2); hang('hose', 5.4, 12.4, .6); room.barrow(4, 4.4); it('plant', 3.02, 2.4, 4.4); it('paint', 5.1, 2.4, 4.4); it('rake', -5, g0, 6.4, 1.2); it('wateringcan', -1.6, g0, 4.4, .5); it('gnome', 8, g0, 3);
    // 2: bicycle
    room.M = wallMatrix[2]; win(0); room.bike(-1); it('skateboard', 3, g0, 6.8, .2); it('cone', 6.4, g0, 4); it('cone', 7.8, g0, 5.2); it('cone', -7.2, g0, 5); it('extinguisher', 6, g0, 1.6);
    // 3: door to the kitchen
    room.M = wallMatrix[3]; doorway('#5b9fc4', '#4a8bb0'); lightSwitch(5.2, 8.4); it('clock', 7.4, 14, .25); hung(-7, 13, 6); it('mouse', -5, g0, 6.6); it('carton', -6.8, g0, 3, .1, 2.8); it('carton', -6.8, 2.26, 3, -.15, 2.3);
    // 4: rolling door to the playground
    room.M = wallMatrix[4]; opening(14.8, 14.6, .12); room.roller(.7);
    // 5: shelves
    room.M = wallMatrix[5]; room.racks(0); [[-4.8, 1.44], [-1.6, 1.44], [3.6, 5.84], [-3.2, 10.24], [.2, 14.64]].forEach(a => it('carton', a[0], a[1], 1.9)); [[2.2, 1.44, RED], [4.6, 1.44, YEL], [-5, 5.84, BLUE], [-2.7, 5.84, GRN], [-.4, 5.84, ORG], [2.4, 10.24, PURPLE], [4.8, 10.24, RED]].forEach(a => it('paint', a[0], a[1], 1.9, 0, a[2])); it('bowlball', .4, 10.24, 1.9); it('helmet', -5, 14.64, 1.9); it('floorlamp', 9, g0, 4.6, 0, ORG);
    // 6: ball run on the wall, mower and tyres
    room.M = wallMatrix[6]; room.chute([-8.6, 16], [3.4, 13.2]); room.chute([8.6, 11.9], [-1.2, 8.6], 1.5, true); [[-7.8, 16.14], [-5.9, 15.72]].forEach(a => { room.next = { type: 'fixed', loose: true, light: true }; it('bowlball', a[0], a[1], 1.5); }); room.ledge(-6, 6.2, 6.6); [[-8, 0], [-5.9, 0], [-3.8, 0], [-6.95, 1], [-4.85, 1], [-5.9, 2]].forEach((a, i) => it('paint', a[0], 6.42 + a[1] * 1.92, 1.45, 0, [RED, YEL, BLUE, GRN, ORG, PURPLE][i])); room.mower(3.4, 5); [0, 1, 2].forEach(i => it('tyre', -5, g0 + i * 1.12, 4));
    // 7: ladder and tool chest
    room.M = wallMatrix[7]; room.ladder(-4.4); room.chest(4); it('toolbox', 2.8, 8.9, 2.4, .2); it('carton', 5.6, 8.9, 2.4, 0, 2.4); it('ball', -.6, g0, 5.6); room.next = { type: 'fixed', loose: true, light: true }; it('tyre', -10.2, g0, 4.6, 0, true); hung(-.4, 14, 2); room.sconce(8.6, 15);
  }
};
