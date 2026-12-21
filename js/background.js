// Sky, sun/moon, stars, clouds and parallax hills. Biome colours blend smoothly; the day/night clock darkens them.
Game.Background = class {
  constructor() {
    const U = Game.Util, C = Game.Config, A = Game.Assets, r = U.rng(9);
    this.t = 0; this.ref = 28 * C.TILE; this.cur = null;
    Game.Biomes.forEach(b => b.rgb = { sky: b.sky.map(U.rgb), hills: b.hills.map(U.rgb), sun: U.rgb(b.sun) });
    this.clouds = Array.from({ length: 9 }, (_, i) => ({ x: r() * 700, y: 8 + (r() * 70 | 0), spr: A.clouds[i % 3], sp: 2 + (r() * 4 | 0), p: .04 + r() * .05 }));
    this.layers = [{ p: .10, s: 60, amp: 70, n: U.noise(21) }, { p: .25, s: 36, amp: 42, n: U.noise(22) }, { p: .45, s: 22, amp: 26, n: U.noise(23) }];
    this.stars = Array.from({ length: 70 }, () => ({ x: r(), y: r() * .7, p: r() * 6.28 }));
  }
  update(dt, tx, gen) {
    const w = gen.weights(tx), z = () => [0, 0, 0], tgt = { sky: [z(), z(), z()], hills: [z(), z(), z()], sun: z() };
    Game.Biomes.forEach((b, i) => { const k = w[i]; if (k < 1e-3) return;
      for (let c = 0; c < 3; c++) { for (let s = 0; s < 3; s++) { tgt.sky[s][c] += b.rgb.sky[s][c] * k; tgt.hills[s][c] += b.rgb.hills[s][c] * k; } tgt.sun[c] += b.rgb.sun[c] * k; } });
    if (!this.cur) this.cur = JSON.parse(JSON.stringify(tgt));
    else { const f = 1 - Math.exp(-1.5 * dt), mix = (a, b) => { for (let c = 0; c < 3; c++) a[c] += (b[c] - a[c]) * f; };
      for (let s = 0; s < 3; s++) { mix(this.cur.sky[s], tgt.sky[s]); mix(this.cur.hills[s], tgt.hills[s]); } mix(this.cur.sun, tgt.sun); }
    this.t += dt;
  }
  col(a) { return `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`; }
  mixc(a, b, k) { return a.map((v, i) => v + (b[i] - v) * k); }
  disc(ctx, cx, cy, r, col, a = 1) {
    ctx.globalAlpha = a; ctx.fillStyle = col;
    for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); ctx.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); }
    ctx.globalAlpha = 1;
  }
  draw(ctx, cam, dn) {
    const w = cam.w, h = cam.h, n = 14, bh = Math.ceil(h / n), dk = dn.darkness, sun = dn.sun;
    const NIGHT = [[5, 6, 18], [10, 16, 48], [24, 32, 78]], stops = this.cur.sky.map((c, i) => this.mixc(c, NIGHT[i], dk * .93));
    const tw = Math.max(0, 1 - Math.abs(sun) / .35) * (1 - dk * .4);           // dusk/dawn glow
    stops[2] = this.mixc(stops[2], [255, 138, 74], tw * .55); stops[1] = this.mixc(stops[1], [200, 100, 120], tw * .2);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), [a, b, u] = t < .5 ? [stops[0], stops[1], t * 2] : [stops[1], stops[2], (t - .5) * 2];
      ctx.fillStyle = this.col(this.mixc(a, b, u)); ctx.fillRect(0, i * bh, w, bh + 1);
    }
    if (dk > .12) {
      ctx.fillStyle = '#fff';
      for (const s of this.stars) { ctx.globalAlpha = Math.min(1, dk * 1.2) * (.55 + .45 * Math.sin(this.t * 2 + s.p)); ctx.fillRect(Math.floor(s.x * w), Math.floor(s.y * h), 1, 1); }
      ctx.globalAlpha = 1;
    }
    const day = dn.time < .5, p = day ? dn.time / .5 : (dn.time - .5) / .5;
    const sx = Math.round(w * (.1 + .8 * p)), sy = Math.round(h * .62 - Math.sin(p * Math.PI) * h * .5);
    if (day) {
      const sc = this.col(this.mixc(this.cur.sun, [255, 150, 80], tw * .7));
      this.disc(ctx, sx, sy, 26, sc, .25); this.disc(ctx, sx, sy, 19, sc, .5); this.disc(ctx, sx, sy, 13, sc);
    } else {
      this.disc(ctx, sx, sy, 18, '#cfd8ff', .12); this.disc(ctx, sx, sy, 12, '#e8eeff');
      ctx.fillStyle = '#c0c8e0'; ctx.fillRect(sx - 5, sy - 4, 3, 3); ctx.fillRect(sx + 2, sy + 1, 3, 3); ctx.fillRect(sx - 3, sy + 5, 2, 2);
    }
    const span = w + 240; ctx.globalAlpha = 1 - dk * .65;
    for (const c of this.clouds) { const x = (((c.x + this.t * c.sp - cam.rx * c.p) % span) + span) % span - 120; ctx.drawImage(c.spr, Math.round(x), c.y); }
    ctx.globalAlpha = 1;
    this.layers.forEach((L, i) => {
      const base = h * .64 - (cam.ry - this.ref) * L.p; ctx.fillStyle = this.col(this.mixc(this.cur.hills[i], [12, 14, 32], dk * .72));
      for (let sx2 = 0; sx2 < w; sx2++) { const top = Math.round(base - L.n((sx2 + cam.rx * L.p) / L.s) * L.amp); ctx.fillRect(sx2, top, 1, h - top); }
    });
  }
};
