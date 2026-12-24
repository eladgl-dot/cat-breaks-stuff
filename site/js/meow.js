// When the cat meows. No sound here, so it can be tested with node.
export class Meow {
  constructor(rnd = Math.random) { this.rnd = rnd; this.quiet = 0; this.was = -1; this.soon = false; this.plan(); }
  plan() { this.wait = 30 + this.rnd() * 30; }
  /** seconds of play that passed; true = meow now */
  tick(dt) { this.quiet += dt; if ((this.wait -= dt) > 0) return false; this.plan(); this.quiet = 0; this.soon = false; return true; }
  /** something big broke: about one time in three the cat has something to say about it */
  bigBreak() { if (this.soon || this.quiet < 8 || this.rnd() > .33) return false; this.soon = true; this.wait = .5 + this.rnd() * .7; return true; }
  voice(n) { let k; do k = Math.min(n - 1, this.rnd() * n | 0); while (n > 1 && k === this.was); return this.was = k; }
}
