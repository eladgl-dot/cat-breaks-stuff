// A short floating cat paw. The arm fades to nothing and trails softly behind.
import * as T from '../vendor/three.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0), SEG = 16, RAD = 16, LEN = 5.6;
const COATS = { orange: ['#f0984a', '#cf6a24', '#fff1de'], grey: ['#98a0ac', '#69717e', '#f5f3f0'], black: ['#46424c', '#46424c', '#46424c'], cream: ['#f3dfc2', '#f3dfc2', '#fffaf0'] };
export class Paw {
  constructor(scene) {
    const n = (SEG + 1) * (RAD + 1); this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); const ix = [];
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = this.geo = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.col, 4)); g.setIndex(ix);
    this.arm = new T.Mesh(g, new T.MeshStandardMaterial({ roughness: .95, vertexColors: true, transparent: true })); this.arm.frustumCulled = false; this.arm.renderOrder = 3; scene.add(this.arm);
    this.fur = new T.MeshStandardMaterial({ roughness: .95 }); const bean = new T.MeshStandardMaterial({ color: '#ef8f98', roughness: .6 }), geos = [], beans = [];
    const ball = (list, r, x, y, z, sx, sy, sz) => { const s = new T.SphereGeometry(r, 18, 14); s.scale(sx, sy, sz); s.translate(x, y, z); list.push(s); };
    ball(geos, 1, 0, 0, -.05, 1.08, .8, 1.12);
    for (const [x, y, z] of [[-.84, -.05, .62], [-.3, .06, 1.02], [.3, .06, 1.02], [.84, -.05, .62]]) { ball(geos, .4, x, y, z, .88, 1, 1.3); ball(beans, .2, x, y - .27, z + .24, 1, 1, 1); } ball(beans, .46, 0, -.55, .15, 1.15, .6, .9);
    this.hand = new T.Group(); for (const [l, m] of [[geos, this.fur], [beans, bean]]) { const o = new T.Mesh(T.mergeGeometries(l), m); o.castShadow = true; this.hand.add(o); } scene.add(this.hand);
    this.at = V(5, 9, 7); this.goal = V(5, 9, 7); this.tail = V(9, 8, 10); this.dir = V(-1, 0, 0); this.side = 1; this.jab = 0; this.t = 0; this.turn = 0;
  }
  coat(name) { const [a, b, c] = (COATS[name] ?? COATS.orange).map(x => new T.Color(x)), k = new T.Color(); this.fur.color.copy(c);
    for (let i = 0; i <= SEG; i++) for (let j = 0; j <= RAD; j++) { const t = i / SEG; k.copy(a); if (i % 4 >= 2 && t < .8 && j !== RAD / 2) k.copy(b); if (t > .82) k.lerp(c, Math.min(1, (t - .82) / .1)); this.col.set([k.r, k.g, k.b, Math.min(1, Math.max(0, (t - .02) / .5)) ** 1.3], (i * (RAD + 1) + j) * 4); } this.geo.attributes.color.needsUpdate = true; }
  /** at = exactly where the pointer is. Only the arm behind it is soft. */
  update(dt, idle, calm, size = 1) { const face = v => v.applyAxisAngle(UP, this.turn);
    this.t += dt; this.at.copy(this.goal); if (idle && !calm) this.at.y += Math.sin(this.t * 2) * .12; const at = this.at.clone(); if (this.jab > 0) { at.add(face(V(-this.side * .25, 0, -.9).multiplyScalar(Math.sin(this.jab * Math.PI)))); this.jab = Math.max(0, this.jab - dt * 6); }
    const rest = at.clone().add(face(V(this.side * 4, -1.6, 3.2).multiplyScalar(size))); this.tail.lerp(rest, 1 - Math.exp(-dt * 14)); const away = this.tail.clone().sub(at), full = LEN * size, len = Math.min(full, Math.max(full * .75, away.length())), calmDir = rest.clone().sub(at).normalize(); away.normalize().multiplyScalar(.45).add(calmDir.multiplyScalar(.55)); if (away.length() < .3) away.copy(rest).sub(at); /* never folds over itself */ away.setLength(len); const s = at.clone().add(away);
    this.dir.lerp(away.clone().negate().normalize(), .35).normalize(); this.hand.position.copy(at); this.hand.lookAt(at.clone().add(this.dir)); this.hand.rotateZ(-this.side * .95); this.hand.scale.setScalar(1.12 * size);
    const e = at.clone().addScaledVector(this.dir, -.6 * size), L = s.distanceTo(e), c = new T.CubicBezierCurve3(s, s.clone().add(face(V(-this.side * L * .3, L * .16, 0))), e.clone().addScaledVector(this.dir, -L * .35), e), n = V(), b = V(), up = V(0, 1, 0);
    for (let i = 0; i <= SEG; i++) { const t = i / SEG, p = c.getPoint(t), g = c.getTangent(t); n.crossVectors(g, up).normalize(); b.crossVectors(n, g); const r = (1.12 - .32 * t) * 1.05 * size; for (let j = 0; j <= RAD; j++) { const a = j / RAD * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r, k = (i * (RAD + 1) + j) * 3; this.pos[k] = p.x + n.x * x + b.x * y; this.pos[k + 1] = p.y + n.y * x + b.y * y; this.pos[k + 2] = p.z + n.z * x + b.z * y; } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
