// Night in the whole house: dim moonlight, warm light around the lamps, and the cat's eyes light up where the paw is.
import * as T from '../vendor/three.js';
import { V, facing, lampGlow } from './room.js';
const TINT = new T.Color('#5a6ca8'), P = V(), D = V();
/** which lamps get a real light: the ones closest to where the player looks. lamps = [{ a: angle around the room, ... }] */
export function nearest(lamps, yaw, n) { const off = l => Math.abs(Math.atan2(Math.sin(l.a + yaw), Math.cos(l.a + yaw))); return [...lamps].sort((p, q) => off(p) - off(q)).slice(0, n); }
export class Night {
  constructor(scene, sun, air) { Object.assign(this, { scene, sun, air, on: false, lamps: [], t: 0 }); this.eyes = new T.SpotLight('#fff3b0', 0, 70, .3, .6, .9); }
  /** more lamp lights cost more time per frame, so weaker devices get fewer */
  count(tier) { return [4, 2, 1, 1][tier]; }
  set(on, place, room, tier) {
    this.on = on; const l = place.light; this.sun.color.set(on ? '#8fa8e8' : l.sun); this.sun.intensity = on ? .5 : 3; this.air.color.set(on ? '#5f74b8' : l.sky); this.air.groundColor.set(on ? '#1d2140' : l.ground); this.air.intensity = on ? .6 : 2; lampGlow(on ? 1.5 : .55);
    this.scene.background.set(l.back); if (on) this.scene.background.multiply(TINT).multiplyScalar(.4);
    room.root.traverse(m => { if (!m.isMesh || !m.material.isMeshBasicMaterial || m.userData.bright) return; const day = m.userData.day ??= m.material.color.clone(); m.material.color.copy(day); if (on) m.userData.moon ? m.material.color.set(m.userData.moon) : m.material.color.multiply(TINT); }); for (const e of room.ents) e.onNight?.(on);
    this.fit(on ? this.count(tier) : 0);
  }
  /** only as many lights in the scene as are in use: by day it costs nothing */
  fit(n) { while (this.lamps.length < n) { const s = new T.SpotLight('#ffb860', 0, 45, 1.2, .9, 1); this.lamps.push(s); this.scene.add(s, s.target); } while (this.lamps.length > n) { const s = this.lamps.pop(); this.scene.remove(s, s.target); s.dispose(); } if (n) this.scene.add(this.eyes, this.eyes.target); else this.scene.remove(this.eyes, this.eyes.target); }
  update(dt, room, yaw, ray, eye) { if (!this.on) return; this.eyes.position.copy(eye); this.eyes.intensity = 170; this.eyes.target.position.copy(ray.origin).addScaledVector(ray.direction, 30); this.eyes.target.updateMatrixWorld();
    const all = []; for (const e of room.ents) if (e.glow) all.push({ e, a: Math.atan2(e.p1.x, -e.p1.z) }); const use = nearest(all, yaw, this.lamps.length).map(l => l.e), free = this.lamps.filter(s => !use.includes(s.lamp));
    for (const e of use) if (!this.lamps.some(s => s.lamp === e)) { const s = free.pop(); s.lamp = e; s.intensity = 0; }
    for (const s of this.lamps) { const e = s.lamp; if (!e || !use.includes(e)) { s.lamp = null; s.intensity = 0; continue; } s.intensity += ((e.hang ? 95 : 62) - s.intensity) * Math.min(1, dt * 7); P.copy(e.glow).applyQuaternion(e.mesh.quaternion).add(e.mesh.position); D.copy(facing(V(0, 0, 1), P)); if (e.hang) { s.position.copy(P); s.target.position.copy(P).setY(0); } else { s.position.copy(P).addScaledVector(D, 3.2); s.position.y += .8; s.target.position.copy(P).addScaledVector(D, -3); s.target.position.y -= 3.4; } s.target.updateMatrixWorld(); } }
}
