// Floating combat text in a built-in 3x5 pixel font (stays crisp at any scale). Numbers pop up with an overshoot
// bounce, drift, then fade. Positions are computed from age every rendered frame, so motion is smooth at any refresh rate.
Game.dmg = null;
Game.DamageText = class {
  constructor() {
    this.list = []; this.cache = {};
    const rows = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
      5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '-': '000000111000000', '+': '000010111010000' };
    this.glyph = rows;
  }
  // x,y = world position (top-centre of the target). text can be a number or a string like "-10" / "+3".
  add(x, y, text, o = {}) {
    if (this.list.length >= 40) this.list.shift();
    const big = !!o.big;
    this.list.push({ x: x + (Math.random() - .5) * 14, y, text: String(text), color: o.color || '#ffffff', big, age: 0, life: big ? 1.15 : .9,
      rise: big ? 26 : 18, drift: (Math.random() - .5) * 18 });
  }
  update(dt) { for (let i = this.list.length - 1; i >= 0; i--) { const e = this.list[i]; e.age += dt; if (e.age >= e.life) this.list.splice(i, 1); } }
  render(text, color, s) {         // pre-rendered, outlined text sprite (cached)
    const key = text + '|' + color + '|' + s; if (this.cache[key]) return this.cache[key];
    const n = text.length, w = n * 3 * s + (n - 1) * s + 2, h = 5 * s + 2, c = Game.Util.canvas(w, h), g = c.getContext('2d');
    const lit = [];
    for (let i = 0; i < n; i++) { const bits = this.glyph[text[i]]; if (!bits) continue;
      for (let k = 0; k < 15; k++) if (bits[k] === '1') lit.push([1 + i * 4 * s + (k % 3) * s, 1 + Math.floor(k / 3) * s]); }
    g.fillStyle = '#1a1020'; for (const [x, y] of lit) for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) g.fillRect(x + dx, y + dy, s, s);
    g.fillStyle = color; for (const [x, y] of lit) g.fillRect(x, y, s, s);
    return this.cache[key] = { c, w, h };
  }
  draw(ctx, cam, alpha = 1) {
    const back = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };     // easeOutBack overshoot
    for (const e of this.list) {
      const t = Math.min(e.life, e.age + alpha / 60);
      const y = e.y - e.rise * back(Math.min(1, t / .3)) - Math.max(0, t - .3) * 8, x = e.x + e.drift * (1 - Math.pow(1 - Math.min(1, t / .6), 2));
      const fade = t < e.life * .55 ? 1 : Math.max(0, 1 - (t - e.life * .55) / (e.life * .45));
      const s = e.big ? (t < .09 ? 3 : 2) : 1, spr = this.render(e.text, e.color, s);      // finishers pop in large, then settle
      ctx.globalAlpha = fade; ctx.drawImage(spr.c, Math.round(x - spr.w / 2 - cam.rx), Math.round(y - spr.h - cam.ry));
    }
    ctx.globalAlpha = 1;
  }
};
