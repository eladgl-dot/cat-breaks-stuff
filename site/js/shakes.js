// Grab something and shake it: every kind of thing does something else.
import { V, R, facing } from './room.js';
import { play, sfx } from './sound.js';
const pick = a => a[Math.random() * a.length | 0], DRINKS = ['#5b3018', '#e9d3b0', '#6f8f3a', '#a3305a', '#3c6fb0'];
/** g: { fx, room, score, ruin, disco, count(name) }, n = how many times this item was shaken */
export function shakeItem(e, g, pan) {
  const n = e.shk = (e.shk ?? 0) + 1, { fx } = g, p = e.p1.clone(), up = V(0, 1, 0).applyQuaternion(e.q1), top = p.clone().addScaledVector(up, e.h / 2);
  const spray = (count, colors, size, o = {}) => { for (let i = 0; i < count; i++) fx.add({ pos: top.clone(), v: V(R(-9, 9), R(4, 14), R(-1, 9)), size: size * R(.7, 1.3), life: R(.8, 1.7), color: pick(colors), ...o }); }, drift = { g: 6, drag: 2.4 };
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
    default: spray(6, ['#e3b27c', '#c98f58'], .08, { g: 20, drag: 1.5 }); play('thudWood', .5, pan, 1.3);
  }
}
