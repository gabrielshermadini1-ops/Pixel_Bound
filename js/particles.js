// Lightweight pixel particles (dust, debris, sparks, smoke). `glow` particles draw after the night overlay.
Game.parts = null;
Game.Particles = class {
  constructor() { this.list = []; }
  emit(o) { if (this.list.length >= 450) this.list.shift(); const p = Object.assign({ vx: 0, vy: 0, g: 0, drag: 0, life: .5, size: 1, color: '#fff', glow: false, shrink: false, delay: 0 }, o); p.max = p.life; this.list.push(p); }
  rnd(a, b) { return a + Math.random() * (b - a); }
  dust(x, y, dir, n, col) { for (let i = 0; i < n; i++) this.emit({ x: x + this.rnd(-3, 3), y: y - 1, vx: dir ? -dir * this.rnd(8, 38) + this.rnd(-8, 8) : this.rnd(-36, 36), vy: -this.rnd(4, 28), g: 24, drag: 4, life: this.rnd(.25, .5), size: this.rnd(1, 2.6), color: col, shrink: true }); }
  debris(x, y, col, n) { for (let i = 0; i < n; i++) this.emit({ x: x + this.rnd(-3, 3), y: y + this.rnd(-3, 3), vx: this.rnd(-55, 55), vy: -this.rnd(25, 95), g: 330, life: this.rnd(.3, .6), size: Math.random() < .5 ? 1 : 2, color: col }); }
  puff(x, y, col, n) { for (let i = 0; i < n; i++) this.emit({ x: x + this.rnd(-3, 3), y: y + this.rnd(-3, 3), vx: this.rnd(-32, 32), vy: -this.rnd(4, 34), drag: 3, life: this.rnd(.35, .8), size: this.rnd(2, 4.5), color: col, shrink: true }); }
  spark(x, y, col, n) { for (let i = 0; i < n; i++) this.emit({ x, y, vx: this.rnd(-75, 75), vy: this.rnd(-85, 15), g: 130, drag: 1.5, life: this.rnd(.2, .45), size: 1, color: col, glow: true }); }
  slash(cx, cy, f, style, col, big) {       // attack trails: particles with staggered delays sweep along the arc
    const arc = (a0, a1, R, n, life, step) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n;
      for (const rr of [R, R - 3]) this.emit({ x: cx + f * (Math.cos(a) * rr + 3), y: cy + Math.sin(a) * rr, life, size: 2, color: col, glow: true, delay: i * step, shrink: true }); } };
    if (style === 'slash1') arc(-1.9, .7, big ? 27 : 21, 9, .17, .012);
    else if (style === 'slash2') arc(.9, -1.5, 21, 9, .17, .012);
    else if (style === 'chop') arc(-1.9, .9, 19, 8, .19, .014);
    else if (style === 'stab') { for (let i = 0; i < 7; i++) for (const dy of [-1, 2]) this.emit({ x: cx + f * (8 + i * 4), y: cy + 3 + dy, life: .15, size: 2, color: col, glow: true, delay: i * .01, shrink: true });
      this.emit({ x: cx + f * 37, y: cy + 3, life: .16, size: 4, color: '#ffffff', glow: true, delay: .07, shrink: true }); }
    else if (style === 'punch') this.emit({ x: cx + f * 15, y: cy + 4, life: .14, size: 4, color: '#ffffff', glow: true, delay: .05, shrink: true });
    else if (style === 'claw') for (let k = -1; k <= 1; k++) for (let j = 0; j < 4; j++) this.emit({ x: cx + f * (7 + j * 2), y: cy - 5 + k * 3 + j, life: .16, size: 1, color: col, glow: true, delay: j * .01 });
    if (big) this.spark(cx + f * 20, cy + 3, '#ffd166', 8);
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i]; if (p.delay > 0) { p.delay -= dt; continue; }
      p.life -= dt; if (p.life <= 0) { this.list.splice(i, 1); continue; }
      const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  draw(ctx, cam, glow) {
    for (const p of this.list) {
      if (p.glow !== glow || p.delay > 0) continue;
      const s = Math.max(1, Math.round(p.size * (p.shrink ? p.life / p.max : 1)));
      ctx.globalAlpha = Math.min(1, p.life / p.max * 1.6); ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - cam.rx), Math.round(p.y - cam.ry), s, s);
    }
    ctx.globalAlpha = 1;
  }
};
