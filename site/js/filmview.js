// Draws a FilmGrid on a surface: smooth edges, darker where deep, and a wet shine.
import * as T from '../vendor/three.js';
import { FilmGrid } from './film.js';
const v = new T.Vector3(), q = new T.Quaternion();
export class Film {
  constructor(host, { size, cell, at, ux, uy, open, spill }) {
    const w = Math.round(size[0] / cell), h = Math.round(size[1] / cell); Object.assign(this, { host, cell, w, h, at, ux, uy, n: ux.clone().cross(uy), acc: 0 }); this.wx = ux.clone(); this.wy = uy.clone(); this.wn = this.n.clone();
    this.grid = new FilmGrid(w, h, open, (i, j, a, c) => { this.acc += a * cell * cell; if (this.acc > .028) { spill(this.world(i + (i === 0 ? -2 : i === w - 1 ? 2 : 0), j + (j === 0 ? -2 : j === h - 1 ? 2 : 0)), this.acc, c); this.acc = 0; } });
    this.data = new Uint8Array(w * h * 4); this.tex = new T.DataTexture(this.data, w, h); this.tex.colorSpace = T.SRGBColorSpace; this.tex.magFilter = this.tex.minFilter = T.LinearFilter; this.last = [.36, .19, .09];
    const m = new T.MeshStandardMaterial({ map: this.tex, roughness: .1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTx; varying vec3 vTy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTx = normalMatrix * vec3(1.,0.,0.); vTy = normalMatrix * vec3(0.,1.,0.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTx; varying vec3 vTy;').replace('#include <map_fragment>', `vec4 fl = texture2D(map, vMapUv); float edge = smoothstep(.045, .13, fl.a); if (edge < .02) discard; float deep = smoothstep(.12, .6, fl.a); diffuseColor = vec4(fl.rgb * mix(1.2, .72, deep), edge * mix(.62, .95, deep));`)
        .replace('#include <normal_fragment_maps>', `vec2 px = 1. / vec2(textureSize(map, 0)); float dx = texture2D(map, vMapUv - vec2(px.x, 0.)).a - texture2D(map, vMapUv + vec2(px.x, 0.)).a, dy = texture2D(map, vMapUv - vec2(0., px.y)).a - texture2D(map, vMapUv + vec2(0., px.y)).a; normal = normalize(normal + (vTx * dx + vTy * dy) * 2.2);`); };
    this.mesh = new T.Mesh(new T.PlaneGeometry(w * cell, h * cell), m); this.mesh.position.copy(at); this.mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ux, uy, this.n)); this.mesh.renderOrder = 1; this.mesh.receiveShadow = true; this.mesh.visible = false; host.add(this.mesh);
  }
  world(i, j) { return this.host.localToWorld(this.at.clone().addScaledVector(this.ux, (i + .5 - this.w / 2) * this.cell).addScaledVector(this.uy, (j + .5 - this.h / 2) * this.cell)); }
  /** world point -> [cell i, cell j, distance above the surface], or null outside */
  local(p) { this.host.worldToLocal(v.copy(p)).sub(this.at); const i = v.dot(this.ux) / this.cell + this.w / 2 - .5, j = v.dot(this.uy) / this.cell + this.h / 2 - .5; return i < -1 || j < -1 || i > this.w || j > this.h ? null : [i, j, v.dot(this.n)]; }
  add(i, j, vol, r, c) { this.last = c; this.mesh.visible = true; this.grid.add(i, j, vol / this.cell / this.cell, r, c); }
  wetAt(p) { const l = this.local(p); if (!l || Math.abs(l[2]) > .5) return null; const k = Math.max(0, Math.min(this.h - 1, Math.round(l[1]))) * this.w + Math.max(0, Math.min(this.w - 1, Math.round(l[0]))); return this.grid.H[k] > .08 ? this.grid.colour(k) : null; }
  step(times) { if (!this.mesh.visible) return; const g = this.grid; this.host.getWorldQuaternion(q); this.wx.copy(this.ux).applyQuaternion(q); this.wy.copy(this.uy).applyQuaternion(q); this.wn.copy(this.n).applyQuaternion(q); if (Math.abs(g.gx + this.wx.y) + Math.abs(g.gy + this.wy.y) > .04) { g.gx = -this.wx.y; g.gy = -this.wy.y; g.box = [0, 0, this.w - 1, this.h - 1]; } for (let i = 0; i < times && g.step(); i++); }
  upload() { const g = this.grid, d = g.dirty; if (!d) return; g.dirty = null; const [r, gg, b] = this.last.map(x => x * 255); for (let j = Math.max(0, d[1] - 1); j <= Math.min(this.h - 1, d[3] + 1); j++) for (let i = Math.max(0, d[0] - 1); i <= Math.min(this.w - 1, d[2] + 1); i++) { const k = j * this.w + i, h = g.H[k], o = k * 4; if (h > .01) { this.data[o] = g.C[k * 3] * 255; this.data[o + 1] = g.C[k * 3 + 1] * 255; this.data[o + 2] = g.C[k * 3 + 2] * 255; } else { this.data[o] = r; this.data[o + 1] = gg; this.data[o + 2] = b; } this.data[o + 3] = Math.min(255, h * 255); } this.tex.needsUpdate = true; }
  dispose() { this.tex.dispose(); this.mesh.material.dispose(); this.mesh.geometry.dispose(); }
}
export const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
