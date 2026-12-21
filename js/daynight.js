// Day/night clock. time 0 = sunrise, .25 = noon, .5 = sunset, .75 = midnight. Also draws the lighting overlay.
Game.DayNight = class {
  constructor() { this.len = Game.Config.DAY_LEN; this.time = .08; this.day = 1; }
  update(dt) { this.time += dt / this.len; if (this.time >= 1) { this.time -= 1; this.day++; } }
  get sun() { return Math.sin(this.time * Math.PI * 2); }
  get darkness() { const x = Game.Util.clamp((.15 - this.sun) / .4, 0, 1); return x * x * (3 - 2 * x); }   // 0 day .. 1 deep night
  get isNight() { return this.darkness > .55; }
  skip() { if (this.sun < 0) { this.time = 0; this.day++; } else this.time = .5; }                         // jump to next dawn / dusk
  clock() { const m = Math.floor(((this.time * 24 + 6) % 24) * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  // Ambient darkness: night on the surface, and deeper dark underground. Lights cut holes in it.
  drawOverlay(ctx, w, h, px, py, depth, world, cam, torch) {
    const A = Math.max(this.darkness * .93, Game.Util.clamp((depth - 3) / 16, 0, 1) * .98);
    if (A < .02) return;
    const c = this.mask || (this.mask = Game.Util.canvas(1, 1)), g = c.getContext('2d');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(8,10,40,${A.toFixed(3)})`; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    const hole = this.hole || (this.hole = this.glowSprite('0,0,0', 1, .26));
    const own = torch ? 145 + Math.sin(performance.now() / 110) * 3 : 64;      // bare eyes see little; a held torch lights the way
    g.drawImage(hole, px - own, py - own, own * 2, own * 2);
    const lights = this.lights(world, cam);
    for (const [x, y, r] of lights) g.drawImage(hole, x - r, y - r, r * 2, r * 2);
    ctx.drawImage(c, 0, 0);
    const warm = this.warm || (this.warm = this.glowSprite('255,140,40', .16, 0));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, A * 1.3);
    for (const [x, y, r] of lights) ctx.drawImage(warm, x - r * .7, y - r * .7, r * 1.4, r * 1.4);
    if (torch) ctx.drawImage(warm, px - own * .8, py - own * .8, own * 1.6, own * 1.6);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  glowSprite(rgb, a, core) {
    const c = Game.Util.canvas(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 64 * core, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return c;
  }
  lights(W, cam) {          // [screenX, screenY, radius] for every glowing tile on or near the screen
    const T = Game.Config.TILE, B = Game.B, out = [], now = performance.now() / 1000, M = 7;
    const R = { [B.TORCH]: 96, [B.FURNACE]: 56, [B.GLOWSHROOM]: 36, [B.LAVA]: 48 };
    for (let ty = Math.floor(cam.ry / T) - M; ty <= Math.floor((cam.ry + cam.h) / T) + M; ty++)
      for (let tx = Math.floor(cam.rx / T) - M; tx <= Math.floor((cam.rx + cam.w) / T) + M; tx++) {
        const id = W.tileAt(tx, ty); let r = R[id];
        if (!r || (id === B.LAVA && (tx & 1 || W.tileAt(tx, ty - 1) === B.LAVA))) continue;    // lava: surface only, every other tile
        if (id === B.TORCH) r += Math.sin(now * 9 + tx * 2.3 + ty) * 3 + Math.sin(now * 23 + tx) * 1.5;      // flicker
        out.push([(tx + .5) * T - cam.rx, (ty + .5) * T - cam.ry, r]);
      }
    for (const s of Game.glows || []) out.push([s.x - cam.rx, s.y - cam.ry, 52 + Math.sin(now * 25) * 3]);      // wizard flames light the dark
    return out;
  }
};
