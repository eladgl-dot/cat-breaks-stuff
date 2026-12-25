// Grab something and shake it: every kind of thing does something else.
import { V, R, facing } from './room.js';
import { play, sfx } from './sound.js';
const pick = a => a[Math.random() * a.length | 0], DRINKS = ['#5b3018', '#e9d3b0', '#6f8f3a', '#a3305a', '#3c6fb0'];
/** g: { fx, room, score, ruin, disco, count(name) }, n = how many times this item was shaken */
export function shakeItem(e, g, pan) {
  const n = e.shk = (e.shk ?? 0) + 1, { fx } = g, p = e.p1.clone(), up = V(0, 1, 0).applyQuaternion(e.q1), top = p.clone().addScaledVector(up, e.h / 2);
  const spray = (count, colors, size, o = {}) => { for (let i = 0; i < count; i++) fx.add({ pos: top.clone(), v: V(R(-9, 9), R(4, 14), R(-1, 9)), size: size * R(.7, 1.3), life: R(.8, 1.7), color: pick(colors), ...o }); }, drift = { g: 6, drag: 2.4 };
  if (e.shake) return e.shake({ ...g, n, p, top, up, pan, spray, drift, play });
  switch (e.name) {
    case 'mug': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 5, 9, V(0, 9, 1), .04); e.fluid = Math.max(0, e.fluid - .1); sfx.splash(.6, pan); } else { spray(3, ['#ffffff'], .22, { g: -5, drag: 2 }); play('pop', .25, pan, 1.5); if ((e.dry = (e.dry ?? 0) + 1) % 8 === 0) { e.fluid = 1; e.fluidColor = pick(DRINKS); e.tint?.(e.fluidColor); play('glug', .8, pan); } } break;
    case 'vase': spray(3, ['#ffd447', '#f6b52c'], .17, { life: 1.6 }); play('coin', .4, pan, R(.9, 1.2)); g.score('coin', 5, p); break;
    case 'flowers': spray(9, ['#fff3e2', '#f2b84b', '#e8765a', '#f5a8a0'], .15, drift); if (e.fluid > 0) { fx.splash(top, e.fluidColor, 3, 7, V(0, 7, 0), .03); e.fluid -= .08; } play('paper', .5, pan, 1.2); break;
    case 'plate': play('gong', .8, pan, 1.6 - Math.min(.8, n * .06), .1); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; fx.add({ pos: p.clone(), v: V(Math.cos(a) * 13, Math.sin(a) * 13, 1), g: 0, drag: 2, size: .12, life: .6, color: pick(['#fff3e2', '#e8765a']) }); } break;
    case 'jar': spray(7, e.candy, .2, { v: undefined, life: 1.8 }); play('shard', .7, pan, 1.3); break;
    case 'book': spray(6, ['#fff6e4', '#f3e3c3'], .24, drift); spray(3, ['#41718f', '#d9604a', '#6b3f25'], .09, { g: -2, drag: 1.5 }); play('paper', .9, pan); break;
    case 'frame': e.redraw?.(n); play('pop', .5, pan, R(.8, 1.4)); spray(5, ['#f2b84b', '#8fd0e6', '#e8765a'], .1, { g: 0, drag: 2 }); break;
    case 'lamp': g.disco(1.6); play('coin', .2, pan, .6 + (n % 5) * .15); break;
    case 'plant': if (e.extra) { const k = Math.min(1.9, e.extra.scale.x + .07); e.extra.scale.setScalar(k); } spray(5, ['#4a2f20', '#6bb274'], .12); play('paper', .5, pan, .7); break;
    case 'bowl': if (g.count('fruit') < 14 && n % 2) { const f = g.room.item('fruit', top.x, top.y + .4, top.z); f.body.setLinvel(facing(V(R(-5, 5), 13, R(1, 5)), p), true); f.pv.set(0, 13, 0); f.safe = 2; } sfx.pop(0); break;
    case 'fruit': { const k = 1 + n * .07; e.mesh.scale.setScalar(k); spray(3, [e.color], .1); play('squish', .4, pan, 1.4 - n * .06); if (n > 9) g.ruin(e); break; }
    case 'yarn': e.recolor?.(n * .09); spray(7, ['#d8577a', '#f2b84b', '#4f8f8b', '#6d7fb8'], .09, { g: 3, drag: 1.2 }); play('pop', .5, pan, .6 + (n % 6) * .16); if (n % 6 === 0 && g.count('yarn') < 8) { const y = g.room.item('yarn', p.x, p.y + 1, p.z); y.mesh.scale.setScalar(.8); y.recolor?.(Math.random()); y.body.setLinvel(facing(V(R(-9, 9), 12, 4), p), true); y.pv.set(0, 12, 0); } break;
    case 'ball': e.recolor?.(n * .07); play('pop', .6, pan, .7 + (n % 7) * .12); { const k = Math.min(1.5, 1 + n * .02); e.mesh.scale.setScalar(k); } break;
    case 'block': play('thudWood', .7, pan, .7 + (n % 8) * .11, .08); spray(3, [e.color, '#fff3e2'], .12, { g: 0, drag: 2 }); break;
    case 'piggy': spray(4, ['#ffd447', '#f6b52c'], .19, { life: 1.6 }); play('coin', .6, pan, R(.8, 1.3)); g.score('coin', 10, p); break;
    case 'teapot': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 6, 9, V(0, 9, 0), .04); e.fluid = Math.max(0, e.fluid - .1); } spray(5, ['#ffffff'], .28, { g: -7, drag: 1.6 }); play('whoosh', .5, pan, 1.8); break;
    case 'fishbowl': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 7, 9, V(0, 8, 0), .05); e.fluid = Math.max(0, e.fluid - .12); sfx.splash(.8, pan); } spray(6, ['#d6f3fb', '#ffffff'], .13, { g: -9, drag: 2 }); if (e.extra) e.extra.rotation.y += 1.1; break;
    case 'globe': e.mesh.children.forEach(m => { if (m !== e.extra && m.geometry && !m.isInstancedMesh) m.geometry.rotateY(.5); }); spray(5, ['#ffffff', '#8fd0e6'], .16, { g: -3, drag: 3 }); play('whoosh', .5, pan, 1.3); break;
    case 'monitor': e.redraw?.(n); play('pop', .5, pan, R(.5, 1.9)); spray(5, ['#7cf5ff', '#ff77c8', '#ffec5e'], .09, { g: 0, drag: 3, life: .6 }); break;
    case 'keyboard': spray(4, ['#fffaf0', '#e8765a'], .15); play('shard', .5, pan, .6); break;
    case 'clock': play('coin', .7, pan, n % 2 ? .75 : .95, .06); break;
    case 'door': play('thudBig', .8, pan, R(.9, 1.2)); play('creak', .5, pan, .7, .3); break;
    case 'cattree': fx.dust(p, 5, '#e9d3b0', .2); play('scratch', .4, pan); break;
    case 'cushion': spray(9, ['#ffffff', '#fff6e4'], .19, { g: 3, drag: 3, life: 2.4 }); play('thudSoft', .5, pan, 1.3); break;
    case 'sofa': fx.dust(p, 6, '#fff6e4', .24); spray(3, ['#ffd447'], .17); play('coin', .4, pan); play('thudSoft', .8, pan, .8); g.score('coin', 10, p); if (n % 5 === 0 && g.count('yarn') < 6) { const y = g.room.item('yarn', p.x * .88, p.y + 6, p.z * .88); y.body.setLinvel(facing(V(-5, 9, 3), p), true); y.pv.set(0, 9, 0); } break;
    case 'table': for (const d of g.room.ents) if (d.drawer && d.table === e) d.body.setLinvel(V(0, 0, n % 2 ? 18 : -18).applyQuaternion(d.q1), true); play('thudWood', .8, pan); play('creak', .5, pan, .7, .3); break;
    case 'drawer': case 'shelf': case 'window': fx.dust(p, 5); play('thudWood', .8, pan, R(.8, 1.1)); play('creak', .4, pan, 1, .3); break;
    case 'shard': spray(4, ['#ffffff', '#ffe9a8'], .07, { g: 0, drag: 2.5, life: .6 }); play('shard', .5, pan, 1.4); break;
    case 'flag': spray(9, ['#e8765a', '#f2b84b', '#4f8f8b', '#d8577a'], .12, drift); play('pop', .4, pan, 1.6); break;
    case 'left': spray(7, ['#6bb274', '#f2b84b', '#fff3e2'], .13, drift); play('paper', .5, pan); break;
    case 'pot': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 6, 9, V(0, 9, 0), .05); e.fluid = Math.max(0, e.fluid - .1); sfx.splash(.6, pan); } play('metal', .4, pan, .8); break;
    case 'lid': case 'pan': case 'ladle': play('metal', .7, pan, (e.name === 'pan' ? .6 : e.name === 'lid' ? .9 : 1.4) + (n % 5) * .12, .1); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; fx.add({ pos: p.clone(), v: V(Math.cos(a) * 11, Math.sin(a) * 11, 1), g: 0, drag: 2.4, size: .11, life: .5, color: '#e9f0f2' }); } break;
    case 'tin': fx.dust(top, 9, e.powder, .3); play('sand', .5, pan, 1.3); break;
    case 'toaster': if (n % 2 && g.count('toast') < 12) { const t = g.room.item('toast', top.x, top.y + .3, top.z); t.body.setLinvel(facing(V(R(-4, 4), 17, R(2, 6)), p), true); t.pv.set(0, 17, 0); t.safe = 2; play('metal', .5, pan, 1.8); } sfx.pop(0); break;
    case 'toast': spray(6, ['#c98f58', '#e9c48f', '#8a5a3a'], .09, { g: 22 }); play('paper', .5, pan, 1.6); break;
    case 'microwave': spray(6, ['#fffaf0', '#ffe9a8'], .2, { g: 16, life: 1.5 }); play('pop', .6, pan, R(.9, 1.8)); if (e.screen?.visible) e.screen.material.color.set(n % 2 ? '#ffd447' : '#3a3325'); break;
    case 'blender': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 7, 11, V(0, 10, 0), .04); e.fluid = Math.max(0, e.fluid - .09); } play('whoosh', .7, pan, 1.6 + (n % 4) * .15); play('glug', .5, pan, 1.4); break;
    case 'egg': { const k = 1 + n * .05; e.mesh.scale.setScalar(k); play('thudWood', .5, pan, 2 + n * .05); if (n > 11) { fx.burst(p, '#fffaf0', 14, 8); for (let i = 0; i < 9; i++) fx.add({ pos: p.clone(), v: V(R(-6, 6), R(4, 12), R(0, 6)), g: 9, drag: 2, size: .22, life: 2, color: '#ffe25e' }); play('pop', 1, pan, 1.9); g.ruin(e); } break; }
    case 'milk': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 7, 9, V(0, 9, 0), .05); e.fluid = Math.max(0, e.fluid - .1); } play('glug', .7, pan); break;
    case 'cake': spray(8, ['#ffd447', '#e8543f', '#2f7fd1', '#fff3e2'], .11, { g: 7, drag: 2 }); play('pop', .5, pan, [1, 1, 1.12, 1, 1.33, 1.26][n % 6], .08); break;
    case 'fish': spray(4, ['#8fd3ea', '#ffffff'], .1); play('squish', .5, pan, 1.5); e.mesh.children.forEach(m => { m.rotation.y = n % 2 ? .35 : -.35; }); break;
    case 'pin': fx.dust(p, 7, '#ffffff', .26); play('thudWood', .5, pan, 1.2); break;
    case 'bin': spray(4, ['#e8543f', '#fff3e2', '#6bb274'], .22); play('metal', .5, pan, .7); if (n % 3 === 0 && g.count('toast') + g.count('fruit') < 16) { const t = g.room.item(n % 2 ? 'toast' : 'fruit', top.x, top.y + .5, top.z); t.body.setLinvel(facing(V(R(-6, 6), 13, R(2, 6)), p), true); t.pv.set(0, 13, 0); t.safe = 2; } break;
    case 'broom': fx.dust(p, 8, '#d9c9a8', .3); play('sand', .4, pan, 1.5); break;
    case 'tap': fx.splash(top, '#a9d4e2', 7, 10, V(0, 5, 3), .06); sfx.splash(.7, pan); break;
    case 'bucket': fx.dust(top, 6, '#ecd08c', .2); spray(8, ['#ecd08c', '#d9b86c'], .1, { g: 26 }); play('sand', .6, pan); break;
    case 'shovel': spray(6, ['#ecd08c', '#d9b86c'], .1, { g: 26 }); play('sand', .5, pan, 1.3); break;
    case 'castle': spray(9, ['#ecd08c', '#d9b86c'], .12, { g: 24 }); play('sand', .7, pan, .8); if (n > 7) g.ruin(e); break;
    case 'gnome': play('pop', .5, pan, 1.3 + (n % 4) * .2, .07); spray(4, ['#ff77c8', '#ffd447', '#8fd0e6'], .13, { g: -4, drag: 2.4 }); e.mesh.scale.setScalar(1 + Math.min(.45, n * .03)); break;
    case 'pitcher': if (e.fluid > 0) { fx.splash(top, e.fluidColor, 7, 9, V(0, 8, 0), .05); e.fluid = Math.max(0, e.fluid - .1); sfx.splash(.7, pan); } spray(3, ['#ffe98a', '#ffffff'], .15, { g: -6, drag: 2 }); break;
    case 'melon': spray(5, ['#2b1711', '#e8404f'], .1); play('thudSoft', .9, pan, 1.4 + (n % 3) * .15); break;
    case 'balloon': e.mesh.scale.setScalar(1 + n * .06); play('creak', .4, pan, 2.6 + n * .1, .08); if (n > 10) g.ruin(e); break;
    case 'bloom': spray(5, [e.color, '#fff3e2'], .12, drift); play('paper', .4, pan, 1.5); break;
    case 'swing': case 'plank': case 'swings': play('creak', .6, pan, .9 + (n % 3) * .15, .2); spray(3, ['#ffffff'], .14, { g: -4, drag: 2 }); break;
    case 'spinner': spray(6, ['#e8543f', '#f7c948', '#2f7fd1', '#3fa45b'], .14, { g: 4, drag: 1.5 }); play('coin', .4, pan, .7 + (n % 6) * .12); break;
    case 'washer': if (e.drum) e.drum.rotation.z += 1.4; spray(7, ['#ffffff', '#d6f3fb', '#f6dcf0'], .3, { g: -5, drag: 1.6, life: 2 }); play('glug', .7, pan, .8); break;
    case 'stove': spray(8, ['#ffd447', '#ff9a3c', '#e8543f'], .25, { g: -6, drag: 1.6, life: .8 }); play('whoosh', .5, pan, .7); break;
    case 'fridge': case 'fridgedoor': spray(7, ['#ffffff', '#d6f3fb'], .15, drift); play('metal', .4, pan, .5); play('coin', .2, pan, 1.7); break;
    case 'counter': case 'smallcounter': case 'dinner': case 'dresser': case 'picnic': case 'chair': play('thudWood', .8, pan, .8 + (n % 3) * .15); fx.dust(p.clone().setY(p.y + 5), 5); break;
    default: spray(6, ['#e3b27c', '#c98f58'], .08, { g: 20, drag: 1.5 }); play('thudWood', .5, pan, 1.3);
  }
}
