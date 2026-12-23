// Score and combo. No graphics here, so it can be tested with node.
export const COMBO_MS = 1500;
export class Rules {
  constructor() { this.mess = 0; this.combo = 0; this.last = -1e9; }
  /** kind 'break' builds a combo; anything else just adds points. */
  event(kind, price, now) {
    if (kind === 'break') { this.combo = now - this.last <= COMBO_MS ? this.combo + 1 : 1; this.last = now; }
    const combo = kind === 'break' ? this.combo : 1, points = price * combo; this.mess += points; return { points, combo };
  }
}
/** Speed for a thrown item from the finger's speed: stronger than the finger, capped, up = towards the wall. */
export function throwVelocity(v) {
  const s = Math.hypot(v.x, v.y); if (s < 5) return { x: v.x, y: v.y, z: 0 };
  const k = Math.min(62, s * 1.45) / s, x = v.x * k, y = v.y * k;
  return { x, y: y + 3, z: y > 6 ? -Math.min(26, y * .6) : 3 + Math.max(0, -y) * .25 };
}
