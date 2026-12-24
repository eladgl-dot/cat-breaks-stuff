// Builds every sound as raw samples, from physics-like parts: a struck object rings at a few
// frequencies that die out, and a break is hundreds of tiny knocks on pieces of different size.
// No browser audio here, so it can be tested with node.
export function makeBank(rate, rnd = Math.random) {
  const R = (a, b) => a + rnd() * (b - a), buf = s => new Float32Array(Math.ceil(rate * s));
  /** ring: one frequency, struck at time t, dying out over d seconds (cheap resonator, no Math.sin per sample) */
  const ring = (o, t, f, amp, d) => { if (f > rate * .45) return; const w = 2 * Math.PI * f / rate, r = Math.exp(-1 / (d * rate / 5)), a = 2 * r * Math.cos(w), b = r * r; let y1 = 0, y2 = 0, i = Math.floor(t * rate), n = Math.min(o.length, i + d * rate | 0), x = amp * Math.sin(w); for (; i < n; i++) { const y = x + a * y1 - b * y2; x = 0; y2 = y1; y1 = y; o[i] += y; } };
  /** noise burst through a low-pass and a high-pass, with quick attack */
  const hiss = (o, t, d, amp, lo, hi, att = .001) => { const a = 1 - Math.exp(-2 * Math.PI * hi / rate), b = 1 - Math.exp(-2 * Math.PI * lo / rate), i0 = Math.floor(t * rate), n = Math.floor(d * rate); let l = 0, l2 = 0, h = 0; for (let i = 0; i < n && i0 + i < o.length; i++) { l += a * (rnd() * 2 - 1 - l); l2 += a * (l - l2); h += b * (l2 - h); const e = Math.min(1, i / (att * rate)) * Math.exp(-5 * i / n); o[i0 + i] += (l2 - h) * amp * e * 2; } };
  /** deep body: pitch drops while it fades, like something heavy landing */
  const boom = (o, t, f0, f1, d, amp) => { let p = 0; const i0 = Math.floor(t * rate), n = Math.floor(d * rate); for (let i = 0; i < n && i0 + i < o.length; i++) { const k = i / n, f = f1 + (f0 - f1) * Math.exp(-k * 9); p += 2 * Math.PI * f / rate; o[i0 + i] += Math.sin(p) * amp * Math.min(1, i / (rate * .003)) * Math.exp(-4.5 * k); } };
  /** many little hits: thick at first, then thinning out */
  const shower = (o, t, d, n, fn) => { for (let i = 0; i < n; i++) { const k = Math.pow(rnd(), 2.4); fn(t + k * d, 1 - k * .75); } };
  const clay = (o, t, size, amp) => { const f = 700 + 3600 * Math.pow(1 - size, 1.6) * R(.7, 1.3); for (const [k, a] of [[1, 1], [2.71, .55], [5.15, .22]]) ring(o, t, f * k * R(.97, 1.03), amp * a, R(.018, .05) * (1 + size)); };
  const glass = (o, t, size, amp) => { const f = 1500 + 4200 * (1 - size) * R(.7, 1.3); for (const [k, a] of [[1, 1], [2.32, .6], [4.25, .35]]) ring(o, t, f * k * R(.98, 1.02), amp * a, R(.08, .32)); };
  const bounce = (o, t, fn) => { let gap = R(.1, .2), a = 1; while (gap > .018 && a > .08) { fn(t, a); t += gap; gap *= R(.62, .76); a *= .7; } };
  const woodHit = (o, t, f, amp, d) => { for (const [k, a] of [[1, 1], [2.18, .6], [3.4, .35], [5.3, .18]]) ring(o, t, f * k * R(.96, 1.04), amp * a, d / Math.sqrt(k)); hiss(o, t, .018, amp * .9, 200, 2600); };
  const snap = (o, t, amp) => { hiss(o, t, .014, amp * 1.5, 500, 6000, .0003); woodHit(o, t, R(180, 420), amp * .6, .07); };
  const make = {
    smashBig: [1.7, o => { boom(o, 0, 130, 44, .42, .75); hiss(o, 0, .1, .8, 90, 1500); hiss(o, .002, .22, .5, 700, 5200); shower(o, 0, .22, 55, (t, a) => clay(o, t, R(.3, 1), .16 * a)); shower(o, .08, .5, 26, (t, a) => clay(o, t, R(0, .7), .1 * a)); for (let i = 0; i < 6; i++) bounce(o, R(.18, .7), (t, a) => clay(o, t, R(.1, .8), .1 * a)); }],
    smash: [1.2, o => { boom(o, 0, 190, 70, .22, .5); hiss(o, 0, .05, .8, 200, 2600); hiss(o, .001, .14, .4, 900, 6000); shower(o, 0, .14, 34, (t, a) => clay(o, t, R(.1, .8), .15 * a)); for (let i = 0; i < 5; i++) bounce(o, R(.1, .45), (t, a) => clay(o, t, R(0, .6), .09 * a)); }],
    glass: [1.8, o => { boom(o, 0, 150, 60, .2, .35); hiss(o, 0, .03, .7, 900, 8000); hiss(o, .002, .3, .32, 2200, 9000); shower(o, 0, .3, 48, (t, a) => glass(o, t, R(.1, 1), .07 * a)); shower(o, .2, 1, 24, (t, a) => glass(o, t, R(0, .7), .04 * a)); for (let i = 0; i < 4; i++) bounce(o, R(.25, .7), (t, a) => glass(o, t, R(.2, .8), .05 * a)); }],
    woodBreak: [1.2, o => { boom(o, 0, 120, 40, .4, .8); for (let i = 0; i < 9; i++) snap(o, Math.pow(rnd(), 2) * .28, R(.3, .8)); shower(o, .05, .5, 40, (t, a) => hiss(o, t, .008, .35 * a, 700, 5000, .0003)); for (let i = 0; i < 4; i++) bounce(o, R(.25, .6), (t, a) => woodHit(o, t, R(160, 380), .16 * a, .08)); }],
    plaster: [1.5, o => { boom(o, 0, 95, 34, .5, .95); hiss(o, 0, .16, .9, 60, 900); shower(o, .02, 1.1, 150, (t, a) => hiss(o, t, R(.006, .03), .4 * a, 150, R(900, 3600))); }],
    thudWood: [.4, o => { boom(o, 0, 150, 72, .16, .6); woodHit(o, 0, R(150, 210), .3, .13); }],
    thudBig: [.8, o => { boom(o, 0, 88, 34, .5, 1); woodHit(o, 0, R(62, 82), .5, .3); hiss(o, 0, .09, .5, 40, 700); shower(o, .04, .2, 6, (t, a) => woodHit(o, t, R(180, 320), .07 * a, .06)); }],
    thudSoft: [.4, o => { boom(o, 0, 74, 38, .24, .85); hiss(o, 0, .17, .55, 40, 420, .006); }],
    cup: [.5, o => { boom(o, 0, 170, 95, .08, .35); for (const [k, a] of [[1, .3], [2.6, .22], [4.9, .1]]) ring(o, 0, R(620, 900) * k, a, .13); hiss(o, 0, .012, .4, 300, 3000); }],
    shard: [.45, o => bounce(o, 0, (t, a) => clay(o, t, R(.1, .7), .3 * a))],
    slap: [.3, o => { hiss(o, 0, .05, .7, 90, 1300, .002); boom(o, 0, 110, 60, .1, .6); }],
    whoosh: [.45, o => { const n = o.length; let l = 0, h = 0; for (let i = 0; i < n; i++) { const k = i / n, e = Math.sin(Math.PI * Math.pow(k, .7)) ** 2, a = 1 - Math.exp(-2 * Math.PI * (250 + 900 * e) / rate); l += a * (rnd() * 2 - 1 - l); h += .01 * (l - h); o[i] += (l - h) * e * .9; } }],
    /* claws on a cardboard box: two soft, rounded strokes, no crackle */
    scratch: [.36, o => { for (let c = 0; c < 2; c++) { const i0 = c * R(.13, .15) * rate | 0, n = R(.13, .16) * rate | 0, wob = R(26, 34); let l = 0, l2 = 0, h = 0; for (let i = 0; i < n && i0 + i < o.length; i++) { const k = i / n, a = 1 - Math.exp(-2 * Math.PI * (1300 - 600 * k) / rate); l += a * (rnd() * 2 - 1 - l); l2 += a * (l - l2); h += .035 * (l2 - h); o[i0 + i] += (l2 - h) * Math.sin(Math.PI * Math.pow(k, .6)) ** 2 * (1 - .3 * Math.sin(2 * Math.PI * wob * i / rate)) * (c ? .8 : 1); } } }],
    splash: [.8, o => { hiss(o, 0, .1, .7, 150, 2200, .002); hiss(o, .03, .4, .3, 500, 3800, .03); for (let i = 0; i < 16; i++) blip(o, R(0, .5), R(260, 1100), R(.05, .16)); }],
    drip: [.16, o => { blip(o, 0, R(420, 950), .4); hiss(o, 0, .012, .12, 800, 4000); }],
    glug: [.5, o => { for (let i = 0; i < 5; i++) blip(o, i * R(.06, .09), R(170, 330), .3, .07); hiss(o, 0, .4, .12, 200, 1400, .04); }],
    rip: [.6, o => { let t = 0; while (t < .42) { hiss(o, t, R(.004, .014), R(.2, .55) * (1 - t), 350, R(1500, 4500), .0004); t += R(.002, .008); } boom(o, 0, 80, 45, .2, .4); }],
    paper: [.4, o => { for (let i = 0; i < 30; i++) hiss(o, Math.pow(rnd(), 1.4) * .3, R(.004, .02), R(.08, .25), 900, R(3000, 7000)); }],
    squish: [.35, o => { hiss(o, 0, .14, .6, 60, 800, .004); for (let i = 0; i < 7; i++) blip(o, R(0, .16), R(130, 420), .2, .05); boom(o, 0, 95, 50, .12, .5); }],
    creak: [.8, o => { let t = 0, f = R(170, 240); while (t < .6) { ring(o, t, f, .16, .03); ring(o, t, f * 2.7, .08, .02); t += R(.007, .013) * (1 + t); f *= R(.985, 1.018); } }],
    coin: [.9, o => { for (const [k, a] of [[1, .2], [1.51, .15], [2.74, .09]]) { ring(o, 0, 2350 * k * R(.99, 1.01), a, .5); ring(o, .07, 3140 * k, a, .7); } }],
    gong: [2.2, o => { for (const [k, a] of [[1, .4], [1.52, .3], [2.03, .25], [2.66, .2], [3.4, .12], [4.6, .08]]) ring(o, 0, 118 * k * R(.99, 1.01), a, 2); hiss(o, 0, .05, .2, 100, 1500); }],
    metal: [.8, o => { boom(o, 0, 160, 90, .07, .3); hiss(o, 0, .01, .35, 400, 3500); const f = R(330, 460); for (const [k, a, d] of [[1, .34, .55], [2.32, .24, .45], [3.86, .15, .32], [5.4, .07, .2]]) ring(o, 0, f * k * R(.98, 1.02), a, d); }],
    /* a soft handful of sand */
    sand: [.45, o => { hiss(o, 0, .4, .5, 300, 2600, .03); hiss(o, .05, .3, .3, 150, 900, .05); }],
    pop: [.2, o => { blip(o, 0, 240, .7, .09); boom(o, 0, 130, 70, .07, .3); }]
  };
  function blip(o, t, f, amp, d = .05) { let p = 0; const i0 = Math.floor(t * rate), n = Math.floor(d * rate); for (let i = 0; i < n && i0 + i < o.length; i++) { const k = i / n; p += 2 * Math.PI * f * (1 + k * 1.1) / rate; o[i0 + i] += Math.sin(p) * amp * Math.sin(Math.PI * Math.pow(k, .45)); } }
  const finish = o => { let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); const g = m > 0 ? .9 / m : 1, tail = Math.min(o.length, rate * .02 | 0); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * g * 1.25) / Math.tanh(1.25) * .95; for (let i = 0; i < tail; i++) o[o.length - 1 - i] *= i / tail; return o; };
  return { names: Object.keys(make), render(name) { const [s, f] = make[name], o = buf(s); f(o); return finish(o); } };
}
