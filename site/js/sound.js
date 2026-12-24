// Plays the sounds from soundbank.js: a few versions of each, slightly detuned every time, in a small room.
import { makeBank } from './soundbank.js';
import { makeSong } from './music.js';
const RATE = 32000, KINDS = 3, raw = {}, bufs = {}, last = {}; let ac, out, wet, voices = 0, on = true;
const bank = makeBank(RATE), todo = []; for (let i = 0; i < KINDS; i++) for (const n of bank.names) todo.push(n);
(function cook() { const t = performance.now(); while (todo.length && performance.now() - t < 6) { const n = todo.shift(); (raw[n] ??= []).push(bank.render(n)); } if (todo.length) setTimeout(cook, 12); else song(); })();
const M_RATE = 24000; let tune = null, tuneReady = false, tuneGain, tuneOn = false, level = 4;
function song() { tune ??= makeSong(M_RATE); const t = performance.now(); let left = 1; while (left && performance.now() - t < 5) left = tune.left(); if (left) setTimeout(song, 14); else { tuneReady = true; startTune(); } }
function startTune() { if (!ac || !tuneReady || tuneOn) return; tuneOn = true; const b = ac.createBuffer(1, tune.out.length, M_RATE), s = ac.createBufferSource(); b.getChannelData(0).set(tune.out); tune = null; s.buffer = b; s.loop = true; tuneGain = ac.createGain(); s.connect(tuneGain).connect(ac.destination); setMusic(level); s.start(); }
/** 0 = off .. 10 */
export function setMusic(v) { level = v; if (tuneGain) tuneGain.gain.value = (v / 10) ** 1.6 * .55; }
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
const R = (a, b) => a + Math.random() * (b - a);
export function setSound(v) { on = v; if (out) out.gain.value = v ? .9 : 0; }
export function wake() { // call only from pointerup/click (phones refuse earlier)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC();
    const comp = ac.createDynamicsCompressor(), low = ac.createBiquadFilter(); comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = .004; low.type = 'lowshelf'; low.frequency.value = 160; low.gain.value = 5; out = ac.createGain(); out.gain.value = on ? .9 : 0; out.connect(low).connect(comp).connect(ac.destination);
    const n = ac.sampleRate * .9 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += (.5 - .42 * i / n) * (Math.random() * 2 - 1 - l); q[i] = l * Math.pow(1 - i / n, 3.2) * (i < ac.sampleRate * .008 ? 0 : 1); } }
    const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .38; wet.connect(cv).connect(out); }
  if (ac.state !== 'running') ac.resume(); startTune(); fetchMeows();
}
export const soundState = () => ({ ctx: ac?.state, tune: tuneOn, sounds: Object.keys(raw).length, voices, meows: cries.filter(Boolean).length });
/** name, loudness 0..1, left-right -1..1, pitch, shortest time between two of the same */
export function play(name, vol = 1, pan = 0, pitch = 1, gap = .045) {
  if (!on || !ac || ac.state !== 'running' || voices > 26 || !raw[name] || vol < .02) return; const t = ac.currentTime; if (t - (last[name] ?? -9) < gap) return; last[name] = t;
  const v = Math.random() * raw[name].length | 0, b = (bufs[name] ??= [])[v] ??= (() => { const q = ac.createBuffer(1, raw[name][v].length, RATE); q.getChannelData(0).set(raw[name][v]); return q; })();
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = pitch * R(.93, 1.07); g.gain.value = Math.min(1, vol); s.connect(g); let e = g; if (ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = Math.max(-.7, Math.min(.7, pan)); g.connect(e); } e.connect(out); e.connect(wet); voices++; s.onended = () => { voices--; e.disconnect(); }; s.start();
}
/* five real cats, CC0, see meow/README.txt */
const MEOWS = 5, cries = []; let asked = false;
function fetchMeows() { if (asked) return; asked = true; for (let i = 0; i < MEOWS; i++) fetch(new URL(`../meow/${i + 1}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { cries[i] = b; }).catch(() => {}); /* no meow is better than no game */ }
export function sayMeow(i, pan = 0) { if (!on || !ac || ac.state !== 'running' || !cries[i]) return false; const s = ac.createBufferSource(), g = ac.createGain(), e = ac.createStereoPanner?.() ?? ac.createGain(); s.buffer = cries[i]; s.playbackRate.value = R(.94, 1.08); g.gain.value = .5; if (e.pan) e.pan.value = pan; s.connect(g).connect(e); e.connect(out); s.onended = () => e.disconnect(); s.start(); return true; }
const THUD = { wood: 'thudWood', big: 'thudBig', soft: 'thudSoft', cup: 'cup', shard: 'shard', metal: 'metal' };
export const sfx = {
  smash: (size, glass, pan) => play(glass ? 'glass' : size > .45 ? 'smashBig' : 'smash', .75 + size * .25, pan, 1.08 - size * .2, .04),
  thud: (mat, p, pan) => THUD[mat] && play(THUD[mat], Math.min(1, p) * (mat === 'shard' ? .4 : .85), pan, mat === 'shard' ? R(.8, 1.3) : 1, .06),
  swipe: pan => play('slap', .55, pan), throwIt: (p, pan) => play('whoosh', .3 + .6 * p, pan, .8 + p * .4), scratch: pan => play('scratch', .4, pan),
  splash: (p, pan) => play('splash', .25 + p * .6, pan, 1.1 - p * .25, .09), glug: pan => play('glug', .5, pan, 1, .28), drip: pan => play('drip', R(.1, .3), pan, R(.8, 1.3), .07),
  pop: i => setTimeout(() => play('pop', .6, 0, .85 + i * .12, 0), i * 90), creak: () => play('creak', .8, 0, .8, .2)
};
