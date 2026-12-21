// HUD: hearts (health) and drumsticks (hunger). Both drain smoothly, pulse when low and ripple when restored.
Game.HUD = class {
  constructor() {
    const mk = (rows, colorAt) => {
      const c = Game.Util.canvas(rows[0].length + 2, rows.length + 2), g = c.getContext('2d');
      const cells = fn => rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && fn(x, y, ch)));
      g.fillStyle = '#1a1020';
      cells((x, y) => [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(([dx, dy]) => g.fillRect(x + dx, y + dy, 1, 1)));
      cells((x, y, ch) => { g.fillStyle = colorAt(x, y, ch); g.fillRect(x + 1, y + 1, 1, 1); });
      return c;
    };
    const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    const MEAT = ['.XXXX...', 'XHXXXX..', 'XXXXXX..', '.XXXXB..', '..XBBB..', '....BBB.', '.....BB.'];
    const hFull = (x, y) => (x === 1 && y === 1) || (x === 2 && y === 1) ? '#ff9aa2' : y > 3 ? '#b3202f' : '#e23b4a';
    const hPois = (x, y) => (x === 1 && y === 1) || (x === 2 && y === 1) ? '#b6ff9a' : y > 3 ? '#2a8a2a' : '#4ac84a';
    const hEmpty = () => '#4a3548';
    this.heart = { full: mk(HEART, hFull), half: mk(HEART, (x, y) => x < 4 ? hFull(x, y) : hEmpty()), empty: mk(HEART, hEmpty),
      fullP: mk(HEART, hPois), halfP: mk(HEART, (x, y) => x < 4 ? hPois(x, y) : hEmpty()) };
    const mFull = (x, y, ch) => ch === 'B' ? '#f4ecd8' : ch === 'H' ? '#f0b070' : '#d9823a';
    const mEmpty = (x, y, ch) => ch === 'B' ? '#6a5c58' : '#4a3a38';
    this.meat = { full: mk(MEAT, mFull), half: mk(MEAT, (x, y, ch) => x < 4 ? mFull(x, y, ch) : mEmpty(x, y, ch)), empty: mk(MEAT, mEmpty) };
    this.shown = undefined;
  }
  draw(ctx, p) {
    const now = performance.now() / 1000;
    if (this.shown === undefined) { this.shown = p.health; this.prev = p.health; this.wave = 0; this.sh = p.hunger; this.prevH = p.hunger; this.hwave = 0; this.last = now; }
    const dt = Math.min(.1, now - this.last); this.last = now;
    if (p.health > this.prev) this.wave = .8; this.prev = p.health; this.wave = Math.max(0, this.wave - dt);
    if (p.hunger > this.prevH + .5) this.hwave = .8; this.prevH = p.hunger; this.hwave = Math.max(0, this.hwave - dt);
    this.shown += (p.health - this.shown) * Math.min(1, 9 * dt);          // smooth drain / fill
    this.sh += (p.hunger - this.sh) * Math.min(1, 9 * dt);
    const n = 10, per = p.maxHealth / n, low = p.health > 0 && p.health < p.maxHealth * .3, pz = p.poison > 0, H = this.heart;
    for (let i = 0; i < n; i++) {
      const v = this.shown - i * per;
      const img = v >= per - .01 ? (pz ? H.fullP : H.full) : v > .01 ? (pz ? H.halfP : H.half) : H.empty;
      let dy = 5 + (p.hurt > 0 && v > 0 ? (Math.floor(p.hurt * 30) & 1) : 0);
      if (low) dy += Math.round(Math.max(0, Math.sin(now * 8 - i * .5)) * 1.5);          // heartbeat when low
      if (this.wave > 0) { const ph = (.8 - this.wave) * 14 - i; if (ph > 0 && ph < 1) dy -= Math.round(Math.sin(ph * Math.PI) * 2); }
      ctx.drawImage(img, 5 + i * 10, dy);
    }
    const hp = p.maxHunger / n, hungry = p.hunger <= 25, starving = p.hunger <= 0;
    for (let i = 0; i < n; i++) {
      const v = this.sh - i * hp, M = this.meat;
      const img = v >= hp - .01 ? M.full : v > .01 ? M.half : M.empty;
      let dy = 17, dx = 0;
      if (starving) dx = Math.floor(now * 18) & 1;                                         // shiver when starving
      else if (hungry && Math.floor(now * 5 + i) % 9 === 0) dy -= 1;                       // restless when hungry
      if (this.hwave > 0) { const ph = (.8 - this.hwave) * 14 - i; if (ph > 0 && ph < 1) dy -= Math.round(Math.sin(ph * Math.PI) * 2); }
      ctx.drawImage(img, 5 + i * 10 + dx, dy);
    }
  }
};
