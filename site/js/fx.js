// Stains, claw marks, paint, drops, chips and dust.
import * as T from '../vendor/three.js';
import { Film, rgb } from './filmview.js';
import { sfx } from './sound.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a);
function tex(draw, w = 128, h = 128) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const art = {
  splat: [(g) => { g.fillStyle = '#fff'; dot(g, 64, 64, 33); for (let i = 0; i < 15; i++) { const a = i * .42 + R(-.1, .1), d = R(28, 40); dot(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, R(4, 11)); if (i % 2) dot(g, 64 + Math.cos(a) * R(48, 58), 64 + Math.sin(a) * R(48, 58), R(1.5, 4)); } }, .28],
  smear: [(g) => { for (let y = 12; y < 116; y += 3) { g.strokeStyle = `rgba(255,255,255,${R(.25, .95)})`; g.lineWidth = R(2, 5); g.lineCap = 'round'; const e = Math.sqrt(1 - ((y - 64) / 54) ** 2) * 56; g.beginPath(); g.moveTo(64 - e * R(.8, 1), y); g.lineTo(64 + e * R(.6, 1), y); g.stroke(); } }, .35],
  /* a sheet of toilet paper */
  sheet: [(g) => { g.fillStyle = '#fff'; g.fillRect(0, 8, 128, 112); g.fillStyle = '#d9d6cf'; for (let y = 12; y < 118; y += 10) g.fillRect(124, y, 3, 5); }, .95],
  drip: [(g) => { g.fillStyle = '#fff'; g.fillRect(50, 0, 28, 108); dot(g, 64, 108, 19); }, .28],
  claw: [(g) => { g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = 22 + i * 26, o = [9, 0, 3, 13][i]; g.beginPath(); g.moveTo(x + 8, 6 + o); g.quadraticCurveTo(x + 9, 64, x - 10, 118 - o); g.quadraticCurveTo(x - 1, 64, x + 8, 6 + o); g.fill(); } }, .95],
  crack: [(g) => { g.strokeStyle = '#fff'; g.fillStyle = '#fff'; dot(g, 64, 64, 5); for (let i = 0; i < 9; i++) { let a = i * .7 + R(-.2, .2), x = 64, y = 64; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { a += R(-.4, .4); x += Math.cos(a) * R(8, 16); y += Math.sin(a) * R(8, 16); g.lineTo(x, y); } g.stroke(); } }, .9],
  /* two pictures in one: a smear of a dragged paw on top (the lines run off both ends), a paw print below */
  paint: [(g) => { g.fillStyle = '#fff'; for (const [y, t] of [[19, 17], [40, 29], [72, 16], [92, 17]]) g.fillRect(0, y, 128, t); g.translate(0, 128); art.print[0](g); }, .45, 256],
  hole: [(g) => { const edge = (r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, q = r * (.82 + .18 * Math.sin(i * 2.7) * Math.cos(i * 1.3)); g.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); } g.closePath(); g.fill(); }; edge(62, '#e9e3d2'); edge(52, '#4a2a1e'); g.save(); g.clip(); for (let y = 0; y < 9; y++) for (let x = -1; x < 6; x++) { g.fillStyle = ['#a9583f', '#9c4d37', '#b5644a'][(x + y * 2 + 9) % 3]; g.fillRect(x * 27 + (y % 2) * 13 + 2, y * 15 + 2, 24, 12); } g.restore(); g.strokeStyle = '#2b1711aa'; g.lineWidth = 7; g.stroke(); }, .95],
  holeF: [(g) => { g.fillStyle = '#e0b37e'; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = i % 2 ? 62 : 44; g.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q * .8); } g.fill(); g.fillStyle = '#1f120c'; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = i % 2 ? 50 : 33; g.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q * .8); } g.fill(); }, .95],
  print: [(g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(64, 82, 27, 21, 0, 0, 7); g.fill(); [[28, 56], [50, 34], [78, 34], [100, 56]].forEach(p => dot(g, p[0], p[1], 12)); }, .5]
};
const mats = {}, quad = new T.PlaneGeometry(1, 1), X = V(), Y = V(), N = V(), P = V(), M = new T.Matrix4(), H = new T.Matrix4(), C = new T.Color(), S = V();
const matOf = k => mats[k] ??= new T.MeshStandardMaterial({ map: tex(art[k][0], 128, art[k][2] ?? 128), roughness: art[k][1], transparent: true, opacity: k === 'paint' || k.startsWith('hole') ? 1 : .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, ...(k === 'paint' && { onBeforeCompile: s => { s.vertexShader = 'attribute float smear;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.y = (vMapUv.y + smear) * .5;'); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map, vMapUv).a;'); } }) });
const UPV = V(0, 1, 0), MANY = { paint: 12 }, ORDER = { hole: 2, holeF: 2, crack: 3, claw: 4, paint: 6, print: 7 };
let serial = 0, keptFilm = null;
/** Put a mark on an object. dir = direction of the mark's long side (world). It sticks to the object when it moves. */
export function mark(host, kind, pos, normal, w, h, color, dir, smear = 0) {
  const cl = host.userData.clip; // keep stains on a table top from hanging over its edge
  if (cl && normal.y > .7) { const q = host.worldToLocal(pos.clone()); if (Math.abs(q.y - cl[2]) < .25) { const ld = dir && dir.clone().applyQuaternion(host.getWorldQuaternion(new T.Quaternion()).invert()), ex = (cl[0] - Math.abs(q.x)) * 2, ez = (cl[1] - Math.abs(q.z)) * 2, sideways = ld && Math.abs(ld.z) > Math.abs(ld.x); if (Math.min(ex, ez) < .2) return null; if (dir) { w = Math.min(w, sideways ? ez : ex); h = Math.min(h, sideways ? ex : ez); } else w = h = Math.min(w, ex, ez); } }
  const box = host.userData.marks ??= {}; let d = box[kind];
  if (!d) { const max = Math.ceil((host.userData.maxMarks ?? 24) * (MANY[kind] ?? 1)); const geo = kind === 'paint' ? quad.clone() : quad; if (geo !== quad) geo.setAttribute('smear', new T.InstancedBufferAttribute(new Float32Array(max), 1)); const im = new T.InstancedMesh(geo, matOf(kind), max); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; im.renderOrder = ORDER[kind] ?? 5; host.add(im); d = box[kind] = { im, max, n: 0 }; }
  const i = d.n++ % d.max; d.im.count = Math.min(d.n, d.max); const m = { im: d.im, i, host, pos: pos.clone(), n: normal.clone(), dir: dir?.clone(), lift: .012 + (serial++ % 30) * .0005, use: d.n };
  if (kind === 'paint') { const a = d.im.geometry.attributes.smear; a.array[i] = smear; a.needsUpdate = true; }
  shape(m, w, h); d.im.setColorAt(i, C.set(color)); d.im.instanceColor.needsUpdate = true; return m;
}
function shape(m, w, h, down = 0) {
  N.copy(m.n).normalize(); if (m.dir) X.copy(m.dir); else { m.dir = V(R(-1, 1), R(-1, 1), R(-1, 1)); X.copy(m.dir); }
  X.addScaledVector(N, -X.dot(N)); if (X.lengthSq() < 1e-4) X.set(N.y, N.z, N.x).addScaledVector(N, -N.y * N.x * 3); X.normalize(); Y.crossVectors(N, X);
  P.copy(m.pos).addScaledVector(N, m.lift).addScaledVector(X, down); M.makeBasis(X, Y, N).scale(S.set(w, h, 1)).setPosition(P);
  m.host.updateWorldMatrix(true, false); H.copy(m.host.matrixWorld).invert(); m.im.setMatrixAt(m.i, M.premultiply(H)); m.im.instanceMatrix.needsUpdate = true;
}
/** Draw every kind of mark once while loading, so the first break does not wait for the graphics card. */
export function warmUp(scene, fx, drawOnce) { const box = new T.Group(); box.position.set(0, 12, -9); scene.add(box); for (const k in art) mark(box, k, V(0, 12, -9), V(0, 0, 1), .01, .01, '#ffffff', V(1, 0, 0)); M.makeScale(.01, .01, .01).setPosition(0, 12, -9); fx.im.setMatrixAt(0, M); fx.im.setColorAt(0, C.set('#ffffff')); fx.im.count = 1; if (!keptFilm) { keptFilm = new Film(box, { size: [.4, .4], cell: .1, at: V(), ux: V(1, 0, 0), uy: V(0, 1, 0), spill() {} }); keptFilm.mesh.visible = true; } /* kept, so its graphics program stays ready */ drawOnce(); keptFilm.mesh.removeFromParent(); fx.im.count = 0; scene.remove(box); box.children.forEach(m => { m.dispose(); if (m.geometry !== quad) m.geometry.dispose(); }); }
export class Fx {
  constructor(scene) {
    this.max = 300; this.p = []; this.drops = []; this.films = []; this.tick = 0; this.turn = 0; // turn = where the player looks, so chips fly towards them
     this.maxDrops = 110;
    this.im = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ roughness: .7 }), this.max); this.im.frustumCulled = false; this.im.count = 0; scene.add(this.im);
  }
  add(o) { if (this.p.length < this.max - 110) this.p.push({ t: 0, g: 45, grow: 0, ...o, v: (o.v ?? V(R(-9, 9), R(4, 14), R(-1, 9))).applyAxisAngle(UPV, this.turn) }); }
  burst(pos, color, n, power) {
    this.add({ pos: pos.clone(), v: V(), g: 0, size: .35, grow: 9, life: .09, color: '#ffffff' });
    for (let i = 0; i < n; i++) this.add({ pos: pos.clone(), v: V(R(-1, 1), R(-.2, 1.2), R(-.5, 1.2)).multiplyScalar(power * R(.5, 1.4)), size: R(.05, .15), life: R(.5, 1.1), color });
    for (let i = 0; i < n * .5; i++) this.add({ pos: pos.clone(), v: V(R(-1, 1), R(0, .7), R(0, 1)).multiplyScalar(power * .5), g: -3, drag: 5, size: R(.18, .4), grow: .9, life: R(.35, .7), color: '#efe4d2' });
  }
  dust(pos, n, color = '#efe4d2', size = .25) { for (let i = 0; i < n; i++) this.add({ pos: pos.clone(), v: V(R(-5, 5), R(1, 5), R(1, 5)), g: 5, drag: 3, size: size * R(.6, 1.2), life: R(.5, 1.1), color }); }
  dispose() { this.films.forEach(f => f.dispose()); this.films = []; this.im.removeFromParent(); this.im.dispose(); this.im.geometry.dispose(); this.im.material.dispose(); }
  film(host, o) { const f = new Film(host, { ...o, spill: (pos, vol, c) => { if (o.under) pos.add(o.under.clone().applyQuaternion(host.getWorldQuaternion(new T.Quaternion()))); this.drops.push({ pos, v: V(R(-.4, .4), -1, R(0, .5)), color: c, vol, t: 0 }); } }); this.films.push(f); return f; }
  /** vol: how much liquid. A full mug is about 2.4 */
  drop(pos, v, color, vol = .03) { if (this.drops.length < this.maxDrops) this.drops.push({ pos: pos.clone(), v: v.clone(), color: rgb(color), vol, t: 0 }); }
  splash(pos, color, n, power, base = V(), vol = .05) { for (let i = 0; i < n; i++) this.drop(pos, V(R(-1, 1), R(.1, 1.2), R(-1, .8)).multiplyScalar(power * R(.4, 1.2)).applyAxisAngle(UPV, this.turn).add(base), color, vol * R(.6, 1.5)); }
  /** cast(from, dir, length) -> {point, normal, host} or null */
  step(dt, cast, slow) {
    this.drops = this.drops.filter(d => { d.t += dt; d.v.y -= 50 * dt; const L = d.v.length() * dt, hit = cast(d.pos, P.copy(d.v).normalize().clone(), L + .02);
      if (hit) { if (hit.host) this.stain(hit.host, hit.point, hit.normal, d); return false; } d.pos.addScaledVector(d.v, dt); return d.t < 3; });
    this.tick++; this.films = this.films.filter(f => { let r = f.host; while (r.parent) r = r.parent; if (r.isScene) return true; f.dispose(); return false; });
    if (this.tick % 2 === 0) for (const f of this.films) f.step(slow ? 1 : 2); if (this.tick % (slow ? 4 : 2) === 0) for (const f of this.films) f.upload();
  }
  stain(host, point, normal, d) { const sp = d.v.length(); if (host.userData.film) { this.film(host, host.userData.film).step(0); host.userData.film = null; }
    for (const f of this.films) if (f.host === host) { const l = f.local(point); if (!l || Math.abs(l[2]) > .4 || normal.dot(f.wn) < .7) continue; const r = Math.min(4, 1 + sp * .05 + d.vol * 8), many = sp > 11 ? 4 : sp > 6 ? 2 : 0; f.add(l[0], l[1], d.vol * (many ? .75 : 1), r, d.color);
        for (let i = 0; i < many; i++) { const a = R(0, 6.28), q = r + R(1, sp * .22); f.add(l[0] + Math.cos(a) * q, l[1] + Math.sin(a) * q, d.vol * .25 / many, .8, d.color); } if (Math.random() < .3) sfx.drip(0); return; }
    const s = Math.cbrt(d.vol) * R(2, 3.4); mark(host, 'splat', point, normal, s, s, C.setRGB(...d.color, T.SRGBColorSpace).clone()); }
  wetAt(p) { for (const f of this.films) if (f.mesh.visible) { const c = f.wetAt(p); if (c) return c; } return null; }
  /** Something with radius r moved from a to b: it pushes liquid along, gets wet, and leaves a trail. */
  smear(e, a, b, r) { for (const f of this.films) { if (!f.mesh.visible) continue; const q = f.local(b); if (!q || q[2] < -.2 || q[2] > r + .25) continue; const o = f.local(a); if (!o) continue; const got = f.grid.push(o[0], o[1], q[0], q[1], Math.min(1.1, r) / f.cell);
      if (got) e.wet = { n: Math.min(30, (e.wet?.n ?? 0) + got.amount), color: got.colour }; else if (e.wet?.n > .3) { const k = Math.min(e.wet.n, .9); e.wet.n -= k; f.grid.add(q[0], q[1], k, 1.6, e.wet.color); } } }
  draw(dt) { let n = 0; const put = (p, s, c) => { if (n >= this.max) return; M.makeScale(s, s, s).setPosition(p); this.im.setMatrixAt(n, M); this.im.setColorAt(n++, C.set(c)); };
    this.p = this.p.filter(p => { p.t += dt; p.v.y -= p.g * dt; if (p.drag) p.v.multiplyScalar(Math.exp(-p.drag * dt)); p.pos.addScaledVector(p.v, dt); if (p.pos.y < .2 && p.v.y < 0) { p.pos.y = .2; p.v.y *= -.35; p.v.x *= .6; p.v.z *= .6; } if (p.t > p.life) return false; const k = p.t / p.life; put(p.pos, (p.size + p.grow * p.t) * (p.life < .15 ? 1 : 1 - k * k), p.color); return true; });
    for (const d of this.drops) { if (n >= this.max) break; const s = Math.cbrt(d.vol) * .34, L = d.v.length(); N.copy(d.v).divideScalar(L || 1); X.set(N.y, N.z, N.x).cross(N).normalize(); Y.crossVectors(N, X); M.makeBasis(X, Y, N).scale(S.set(s, s, s * (1 + Math.min(2.6, L * .09)))).setPosition(d.pos); this.im.setMatrixAt(n, M); this.im.setColorAt(n++, C.setRGB(...d.color, T.SRGBColorSpace)); } this.im.count = n; this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true; }
  get busy() { return this.p.length + this.drops.length > 0; }
}
