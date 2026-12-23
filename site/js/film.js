// Liquid lying on a surface: a grid of small cells, each with a height and a colour.
// It spreads, pools, joins, runs downhill, leaves a thin trail and spills over edges.
// The grid part (FilmGrid) has no graphics, so it can be tested with node.
const HOLD = .14, THIN = .09; // a pool stays put under HOLD, a running trail leaves THIN behind
export class FilmGrid {
  /** open: which sides let liquid fall off, e.g. {l, r, u, d}. onOut(i, j, amount, colour) is called for that liquid. */
  constructor(w, h, open = {}, onOut = null) {
    this.w = w; this.h = h; this.open = open; this.onOut = onOut; this.H = new Float32Array(w * h); this.C = new Float32Array(w * h * 3); this.box = null; this.dirty = null; this.flip = 0; this.gx = 0; this.gy = 0;
    this.mob = Float32Array.from({ length: w }, () => .35 + Math.random() * .65);
  }
  wake(i, j, r = 1) { const grow = b => b ? [Math.min(b[0], i - r), Math.min(b[1], j - r), Math.max(b[2], i + r), Math.max(b[3], j + r)] : [i - r, j - r, i + r, j + r]; this.box = grow(this.box); this.dirty = grow(this.dirty); }
  put(i, j, v, c) { if (v <= 0) return; if (i < 0 || j < 0 || i >= this.w || j >= this.h) { const side = i < 0 ? 'l' : i >= this.w ? 'r' : j < 0 ? 'd' : 'u'; if (this.open[side]) this.onOut?.(Math.max(0, Math.min(this.w - 1, i)), Math.max(0, Math.min(this.h - 1, j)), v, c); else this.put(Math.max(0, Math.min(this.w - 1, i)), Math.max(0, Math.min(this.h - 1, j)), v, c); return; }
    const k = j * this.w + i, o = this.H[k], n = o + v, f = v / n; for (let q = 0; q < 3; q++) this.C[k * 3 + q] += (c[q] - this.C[k * 3 + q]) * f; this.H[k] = n; }
  /** amount = height x cells */
  add(i, j, amount, r, c) { i = Math.round(i); j = Math.round(j); const R = Math.ceil(r); let sum = 0; const cells = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y) / (r + .5); if (d < 1) { const k = 1 - d * d; cells.push([x, y, k]); sum += k; } } for (const [x, y, k] of cells) this.put(i + x, j + y, amount * k / sum, c); this.wake(i, j, R + 1); }
  colour(k) { return [this.C[k * 3], this.C[k * 3 + 1], this.C[k * 3 + 2]]; }
  step() {
    if (!this.box) return false; const { w, h, H, gx, gy } = this, G = Math.hypot(gx, gy); let [x0, y0, x1, y1] = this.box; x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(w - 1, x1); y1 = Math.min(h - 1, y1); this.box = null; this.flip ^= 1; let moved = false;
    const move = (i, j, a, b, q) => { const k = j * w + i; if (q < .002) return; H[k] -= q; this.put(a, b, q, this.colour(k)); this.wake(i, j); this.wake(Math.max(0, Math.min(w - 1, a)), Math.max(0, Math.min(h - 1, b))); moved = true; };
    const at = (a, b) => a < 0 || b < 0 || a >= w || b >= h ? (this.open[a < 0 ? 'l' : a >= w ? 'r' : b < 0 ? 'd' : 'u'] ? 0 : 9) : H[b * w + a];
    for (let jj = 0; jj <= y1 - y0; jj++) for (let ii = 0; ii <= x1 - x0; ii++) { const i = this.flip ? x0 + ii : x1 - ii, j = gy < -.05 ? y0 + jj : this.flip ? y0 + jj : y1 - jj, k = j * w + i; let v = H[k]; if (v <= THIN) continue;
      if (G > .05 && v > HOLD + .05) { // run downhill, with a little wander so trails are not ruler-straight
        const s = Math.min(1, G) * this.mob[i], dy = Math.abs(gy) >= Math.abs(gx) ? Math.sign(gy) : 0, dx = dy ? 0 : Math.sign(gx), side = Math.random() < .12 ? (Math.random() < .5 ? -1 : 1) : 0; move(i, j, i + dx + (dy ? side : 0), j + dy + (dx ? side : 0), Math.min(v - THIN, v * (.2 + .6 * s))); v = H[k]; }
      const strong = G > .4 ? .7 : 1; if (v > HOLD) for (let q = 0; q < 4; q++) { const n = (q + (this.flip ? 0 : 2)) & 3, a = i + (n === 0 ? 1 : n === 1 ? -1 : 0), b = j + (n === 2 ? 1 : n === 3 ? -1 : 0), o = at(a, b), d = v - o; if (d > (o < .03 ? .3 : .03) * (G > .4 ? 1.5 : 1)) { move(i, j, a, b, Math.min(d * .2 * strong, v - HOLD)); v = H[k]; if (v <= HOLD) break; } } }
    return moved; }
  /** Something with radius r slid from (i,j) to (a,b): it shoves liquid along and leaves a thin film. Returns {amount, colour} it soaked up. */
  push(i, j, a, b, r) { const dx = a - i, dy = b - j, R = Math.ceil(r), jobs = []; let got = 0, col = null; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { if (x * x + y * y > r * r) continue; const X = Math.round(i) + x, Y = Math.round(j) + y; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; const k = Y * this.w + X, v = this.H[k]; if (v > THIN) jobs.push([X, Y, k, (v - THIN * (.6 + Math.random() * .4)) * .75]); }
    for (const [X, Y, k, q] of jobs) { const c = this.colour(k); this.H[k] -= q; col = c; got += q * .06; this.put(Math.round(X + dx * (.7 + Math.random() * .5)), Math.round(Y + dy * (.7 + Math.random() * .5)), q * .94, c); }
    if (jobs.length) { this.wake(Math.round(i), Math.round(j), R + 1); this.wake(Math.round(a), Math.round(b), R + Math.ceil(Math.hypot(dx, dy) * .3) + 1); } return col ? { amount: got, colour: col } : null; }
  get total() { let s = 0; for (const v of this.H) s += v; return s; }
}
