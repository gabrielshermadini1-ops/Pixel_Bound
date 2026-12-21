// Smooth camera: velocity look-ahead, soft vertical dead-zone in the air, render interpolation and screen shake.
Game.shakeT = 0; Game.shakeD = 1; Game.shakeM = 0;
Game.shake = (mag, dur) => { if (mag >= Game.shakeM * Game.shakeT / Game.shakeD) { Game.shakeM = mag; Game.shakeT = dur; Game.shakeD = dur; } };
Game.Camera = class {
  constructor(world) { this.world = world; this.x = 0; this.y = 0; this.px = 0; this.py = 0; this.look = 0; this.rx = 0; this.ry = 0; this.w = 1; this.h = 1; }
  resize(w, h) { this.w = w; this.h = h; }
  follow(t, dt, snap) {
    const T = Game.Config.TILE, clamp = Game.Util.clamp;
    this.px = this.x; this.py = this.y;
    Game.shakeT = Math.max(0, Game.shakeT - dt);
    this.look += (clamp(t.vx * .3, -28, 28) - this.look) * (snap ? 1 : 1 - Math.exp(-3 * dt));
    const gx = t.x + t.w / 2 - this.w / 2 + this.look;
    const gy = t.y + t.h / 2 - this.h / 2 - 12 + Math.max(0, Math.min(22, t.vy * .06));
    if (snap) { this.x = gx; this.y = gy; }
    else {
      let dy = gy - this.y;
      if (!t.onGround) dy -= clamp(dy, -26, 26) * .85;                 // don't chase every jump arc
      this.x += (gx - this.x) * (1 - Math.exp(-6 * dt)); this.y += dy * (1 - Math.exp(-4.5 * dt));
    }
    this.y = clamp(this.y, 0, Math.max(0, this.world.h * T - this.h));
    if (snap) { this.px = this.x; this.py = this.y; }
  }
  prepare(alpha) {        // called every rendered frame: interpolate between physics steps
    let x = this.px + (this.x - this.px) * alpha, y = this.py + (this.y - this.py) * alpha;
    if (Game.shakeT > 0) { const m = Game.shakeM * Game.shakeT / Game.shakeD; x += (Math.random() - .5) * 2 * m; y += (Math.random() - .5) * 2 * m; }
    this.rx = Math.round(x); this.ry = Math.round(Math.max(0, Math.min(y, this.world.h * Game.Config.TILE - this.h)));
  }
};
