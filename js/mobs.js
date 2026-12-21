// Mobs: neutral animals (skittish or fight-back), a tameable fox and a friendly healing sprite.
// Add a mob = one `def(...)` entry (stats, biomes, drops, sprite). AI styles: ground, swim, fly.
Game.MobDefs = (() => {
  const B = Game.B, I = Game.I, U = Game.Util, D = {};
  const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sp = (w, h, fn) => (v, tame) => [0, 1].map(f => { const c = U.canvas(w, h), g = c.getContext('2d'); fn(g, f, v, tame); return c; });
  const def = (id, o) => (D[id] = Object.assign({ id, speed: 30, hp: 5, ai: 'ground', temper: 'skittish', drops: [], weight: 1, cap: 3, fleeR: 80, biomes: [], variants: 1 }, o));

  def('rabbit', { name: 'Rabbit', w: 9, h: 8, hp: 4, speed: 38, hop: true, biomes: ['forest', 'snow'], weight: 3, cap: 4, drops: [[I.RAW_MEAT, 1, 1, 1]],
    sprite: sp(9, 8, (g, f) => { R(g, '#cdb99a', 1, 3, 5, 4); R(g, '#fff', 0, 4, 2, 2); R(g, '#cdb99a', 5, 2, 3, 4); R(g, '#cdb99a', 5, 0, 1, 3); R(g, '#cdb99a', 7, 0, 1, 3);
      R(g, '#f0a0b0', 8, 4, 1, 1); R(g, '#1a1020', 7, 3, 1, 1); if (f) { R(g, '#a89478', 0, 6, 2, 1); R(g, '#a89478', 6, 6, 3, 1); } else { R(g, '#a89478', 1, 7, 2, 1); R(g, '#a89478', 5, 7, 2, 1); } }) });
  def('boar', { name: 'Boar', w: 14, h: 10, hp: 14, speed: 26, temper: 'neutral', dmg: 8, reach: 8, windup: .4, strike: .22, lunge: 190, recover: .5, biomes: ['forest', 'jungle'], weight: 2, cap: 2, drops: [[I.RAW_MEAT, 1, 3, 1]],
    sprite: sp(14, 10, (g, f) => { R(g, '#6b4a3a', 1, 2, 10, 6); R(g, '#3b2a22', 2, 1, 8, 1); R(g, '#7a5644', 10, 3, 4, 5); R(g, '#c89a8a', 13, 5, 1, 2); R(g, '#fff', 12, 7, 1, 1);
      R(g, '#3b2a22', 10, 2, 2, 1); R(g, '#1a1020', 11, 4, 1, 1); R(g, '#6b4a3a', 0, 3, 1, 2);
      R(g, '#3b2a22', 2 + f, 8, 2, 2); R(g, '#3b2a22', 5 - f, 8, 2, 2); R(g, '#3b2a22', 8 + f, 8, 2, 2); R(g, '#3b2a22', 10 - f, 8, 2, 2); }) });
  def('lizard', { name: 'Sand Lizard', w: 12, h: 5, hp: 3, speed: 55, biomes: ['desert'], weight: 3, cap: 3, fleeR: 70, drops: [[I.RAW_MEAT, 1, 1, .6]],
    sprite: sp(12, 5, (g, f) => { R(g, '#c8a23c', 2, 2, 8, 2); R(g, '#8a6a1c', 3, 2, 5, 1); R(g, '#c8a23c', 10, 1, 2, 3); R(g, '#c8a23c', 0, 3, 3, 1); R(g, '#1a1020', 11, 2, 1, 1);
      R(g, '#8a6a1c', 3 + f, 4, 1, 1); R(g, '#8a6a1c', 7 - f, 4, 1, 1); }) });
  def('penguin', { name: 'Penguin', w: 9, h: 12, hp: 7, speed: 22, biomes: ['snow'], weight: 3, cap: 3, fleeR: 50, drops: [[I.RAW_MEAT, 1, 2, 1]],
    sprite: sp(9, 12, (g, f) => { R(g, '#2a2a3a', 1, 1, 6, 10); R(g, '#2a2a3a', 2, 0, 4, 1); R(g, '#f4f4f8', 3, 4, 4, 6); R(g, '#f4f4f8', 5, 2, 2, 2); R(g, '#1a1020', 6, 3, 1, 1);
      R(g, '#ff9a1f', 7, 4, 2, 1); R(g, '#1c1c28', 0, 5, 1, 4); R(g, '#ff9a1f', 2 + f, 11, 2, 1); R(g, '#ff9a1f', 5 - f, 11, 2, 1); }) });
  def('frog', { name: 'Frog', w: 8, h: 6, hp: 3, speed: 30, hop: true, biomes: ['swamp', 'jungle'], weight: 3, cap: 3, fleeR: 45, drops: [[I.RAW_MEAT, 1, 1, .7]],
    sprite: sp(8, 6, (g, f) => { R(g, '#4a9a3a', 1, 2, 6, 3); R(g, '#7acf5a', 2, 2, 4, 1); R(g, '#4a9a3a', 1, 1, 2, 2); R(g, '#4a9a3a', 5, 1, 2, 2); R(g, '#1a1020', 2, 1, 1, 1); R(g, '#1a1020', 6, 1, 1, 1);
      if (f) { R(g, '#3a7a2c', 0, 5, 3, 1); R(g, '#3a7a2c', 5, 5, 3, 1); } else { R(g, '#3a7a2c', 0, 4, 2, 2); R(g, '#3a7a2c', 6, 4, 2, 2); } }) });
  def('fish', { name: 'Fish', w: 10, h: 6, hp: 2, speed: 28, ai: 'swim', biomes: ['ocean', 'swamp'], weight: 4, cap: 6, fleeR: 60, variants: 4, drops: [[I.RAW_FISH, 1, 1, 1]],
    sprite: sp(10, 6, (g, f, v) => { const c = ['#ff9a3a', '#4ab0e8', '#e8e04a', '#c05aff'][v || 0]; R(g, c, 2, 1, 7, 4); R(g, c, 8, 2, 2, 2); R(g, c, 0, f ? 0 : 1, 2, f ? 3 : 4);
      R(g, 'rgba(255,255,255,.35)', 3, 4, 5, 1); R(g, 'rgba(0,0,0,.25)', 4, 0, 3, 1); R(g, '#fff', 7, 2, 1, 1); }) });
  def('salamander', { name: 'Magma Salamander', w: 13, h: 6, hp: 12, speed: 28, temper: 'neutral', dmg: 10, reach: 6, windup: .3, lunge: 90, lavaImmune: true, biomes: ['volcanic'], weight: 3, cap: 2,
    drops: [[I.RAW_MEAT, 1, 1, .8], [B.MAGMITE, 1, 2, .5]],
    sprite: sp(13, 6, (g, f) => { R(g, '#d84a1a', 1, 2, 10, 3); R(g, '#d84a1a', 10, 1, 3, 4); R(g, '#ff8a3a', 2, 4, 8, 1); R(g, '#ffd27a', 3, 2, 1, 1); R(g, '#ffd27a', 6, 2, 1, 1); R(g, '#ffd27a', 8, 3, 1, 1);
      R(g, '#b83a14', 0, 3, 2, 1); R(g, '#fff', 12, 2, 1, 1); R(g, '#b83a14', 3 + f, 5, 1, 1); R(g, '#b83a14', 8 - f, 5, 1, 1); }) });
  def('slug', { name: 'Void Slug', w: 12, h: 6, hp: 10, speed: 14, temper: 'neutral', dmg: 8, reach: 4, windup: .5, lunge: 40, biomes: ['corrupt'], weight: 3, cap: 2, drops: [[B.SHADOWITE, 1, 2, .6]],
    sprite: sp(12, 6, (g, f) => { R(g, '#4a2a7a', 1, 2 + f, 10, 4 - f); R(g, '#6a3fa0', 2, 2 + f, 8, 1); R(g, '#4a2a7a', 9, 0, 1, 2); R(g, '#4a2a7a', 11, 0, 1, 2); R(g, '#e0b8ff', 10, 3, 1, 1); }) });
  def('shroomling', { name: 'Shroomling', w: 9, h: 10, hp: 5, speed: 20, biomes: ['mushroom'], weight: 3, cap: 3, fleeR: 40, drops: [[B.GLOWSHROOM, 1, 2, .8]],
    sprite: sp(9, 10, (g, f) => { R(g, '#e8dcc8', 3, 5, 3, 4); R(g, '#c85bff', 1, 1, 7, 4); R(g, '#c85bff', 2, 0, 5, 1); R(g, '#f6d0ff', 3, 1, 1, 1); R(g, '#f6d0ff', 6, 2, 1, 1);
      R(g, '#1a1020', 3, 6, 1, 1); R(g, '#1a1020', 5, 6, 1, 1); R(g, '#e8dcc8', 3 + f, 9, 1, 1); R(g, '#e8dcc8', 5 - f, 9, 1, 1); }) });
  def('fox', { name: 'Fox', w: 12, h: 8, hp: 8, speed: 40, tame: true, biomes: ['forest', 'snow'], weight: 1, cap: 1, fleeR: 90, drops: [[I.RAW_MEAT, 1, 1, .5]],
    sprite: sp(12, 8, (g, f, v, tame) => { R(g, '#e8742a', 1, 3, 7, 3); R(g, '#e8742a', 0, 2, 3, 3); R(g, '#fff', 0, 2, 1, 2); R(g, '#e8742a', 8, 2, 4, 4); R(g, '#e8742a', 9, 0, 1, 2); R(g, '#e8742a', 11, 0, 1, 2);
      R(g, '#fff', 10, 4, 1, 2); R(g, '#1a1020', 11, 4, 1, 1); R(g, '#1a1020', 10, 3, 1, 1); R(g, tame ? '#e23b4a' : '#fff', 8, 5, 3, 1);
      R(g, '#3a2a22', 2 + f, 6, 1, 2); R(g, '#3a2a22', 4 - f, 6, 1, 2); R(g, '#3a2a22', 6 + f, 6, 1, 2); R(g, '#3a2a22', 8 - f, 6, 1, 2); }) });
  def('sprite', { name: 'Healing Sprite', w: 9, h: 9, hp: 6, speed: 34, ai: 'fly', temper: 'friendly', friendly: true, biomes: ['forest', 'jungle', 'mushroom'], weight: 1, cap: 2,
    sprite: sp(9, 9, (g, f) => { g.fillStyle = 'rgba(255,240,160,.22)'; for (let y = -4; y <= 4; y++) { const hw = Math.round(Math.sqrt(16 - y * y)); g.fillRect(4 - hw, 4 + y, hw * 2 + 1, 1); }
      R(g, 'rgba(180,230,255,.9)', 1, f ? 1 : 3, 2, 3); R(g, 'rgba(180,230,255,.9)', 6, f ? 1 : 3, 2, 3); R(g, '#fff8d0', 3, 3, 3, 3); R(g, '#ffd166', 4, 4, 1, 1); }) });

  // ---- hostile night monsters ----
  def('zombie', { name: 'Zombie', w: 10, h: 16, hp: 16, speed: 28, temper: 'hostile', hostile: true, aggro: 520, dmg: 10, reach: 5, windup: .32, lunge: 70, cap: 4, weight: 4, drops: [[B.COAL, 1, 2, .5], [B.IRON, 1, 1, .2]],
    sprite: sp(10, 16, (g, f) => { const sk = '#6a9a5a';
      R(g, sk, 2, 0, 5, 5); R(g, '#2a3a2a', 2, 0, 5, 1); R(g, '#2a3a2a', 2, 1, 1, 2); R(g, '#ff4a4a', 5, 2, 1, 1); R(g, '#2a1a1a', 5, 4, 2, 1);
      R(g, '#3a4a7a', 2, 5, 5, 6); R(g, '#2c3860', 2, 10, 5, 1); R(g, sk, 6, 6, 4, 2); R(g, '#527a44', 6, 8, 3, 1);
      R(g, '#3a3050', 2 + f, 11, 2, 4); R(g, '#3a3050', 5 - f, 11, 2, 4); R(g, '#1a1020', 2 + f, 15, 3, 1); R(g, '#1a1020', 5 - f, 15, 3, 1); }) });
  def('wizard', { name: 'Dark Wizard', w: 11, h: 17, hp: 12, speed: 22, temper: 'hostile', hostile: true, caster: true, aggro: 420, keep: 115, range: 250, cap: 2, weight: 2,
    drops: [[B.GOLD, 1, 1, .4], [B.GLOWCAP, 1, 2, .5]],
    sprite: sp(11, 17, (g, f) => {
      R(g, '#3a2a7a', 2, 8, 7, 8); R(g, '#c8a0ff', 2, 15, 7, 1); R(g, '#2c1f5a', 4, 9, 1, 6); R(g, '#f4f4f4', 3, 8, 4, 2); R(g, '#e8c8a0', 3, 5, 4, 3); R(g, '#1a1020', 6, 6, 1, 1);
      R(g, '#5a2f9a', 4, 0, 2, 2); R(g, '#5a2f9a', 3, 2, 4, 2); R(g, '#5a2f9a', 1, 4, 8, 1); R(g, '#ffd166', 5, 2, 1, 1);
      R(g, '#8a5a30', 9, 4, 1, 12); R(g, '#5aff5a', 8, 1 + f, 3, 3); R(g, '#d8ffd0', 9, 2 + f, 1, 1); R(g, '#1a1020', 3 + f, 16, 2, 1); R(g, '#1a1020', 6 - f, 16, 2, 1); }) });
  def('imp', { name: 'Bomb Imp', w: 10, h: 12, hp: 8, speed: 34, temper: 'hostile', hostile: true, explodes: true, aggro: 460, dmg: 6, reach: 5, windup: .2, lunge: 110, cap: 3, weight: 2, drops: [[B.COAL, 2, 4, 1], [B.MAGMITE, 1, 1, .2]],
    sprite: sp(10, 12, (g, f) => { R(g, '#2a2a34', 1, 3, 8, 8); R(g, '#2a2a34', 2, 2, 6, 1); R(g, '#3a3a46', 2, 3, 6, 1); R(g, '#6a6a7a', 2, 5, 2, 2);
      R(g, '#ff4a2a', 4, 5, 1, 1); R(g, '#ff4a2a', 7, 5, 1, 1); R(g, '#1a1a22', 4, 8, 4, 1); R(g, '#8a6a3a', 5, 1, 1, 2); R(g, f ? '#ffd166' : '#ff7a2a', 4, 0, 3, 1);
      R(g, '#1a1a22', 2 + f, 11, 2, 1); R(g, '#1a1a22', 6 - f, 11, 2, 1); }) });
  const COL = { rabbit: '#cdb99a', boar: '#6b4a3a', lizard: '#c8a23c', penguin: '#4a4a5a', frog: '#4a9a3a', fish: '#6aa8d8', salamander: '#d84a1a', slug: '#6a3fa0', shroomling: '#c85bff', fox: '#e8742a', sprite: '#fff8d0', zombie: '#6a9a5a', wizard: '#5a2f9a', imp: '#ff7a2a' };
  Object.keys(COL).forEach(k => D[k].col = COL[k]);
  return D;
})();

Game.Mob = class {
  constructor(def, x, y, variant = 0) {
    Object.assign(this, { def, x, y, w: def.w, h: def.h, vx: 0, vy: 0, hp: def.hp, variant, facing: Math.random() < .5 ? -1 : 1, dir: 0, timer: Math.random() * 2,
      hopT: Math.random(), hurt: 0, anger: 0, fear: 0, barT: 0, heartT: 0, healT: 0, glow: 0, atkCd: 0, t: Math.random() * 10, seed: Math.random() * 6.28,
      tamed: false, onGround: false, dead: false, noDrops: false, vyT: 0, fuse: 0, boom: false, noBoom: false, castT: 1 + Math.random() * 1.5, burn: 0, px: x, py: y, phase: 0, squash: 0, gnd: false, atk: 0, atkT: 0, alert: 0, castFlash: 0, recoil: 0 });
  }
  hit(dmg, fromX, kb = 1, col) {
    if (this.def.friendly || this.fuse > 0) return;
    this.hp -= dmg; this.hurt = .3; this.barT = 3;
    if (Game.dmg) Game.dmg.add(this.x + this.w / 2, this.y, Math.max(1, Math.round(dmg)), { color: col || (kb > 1 ? '#ffd166' : '#ffffff'), big: kb > 1 });
    if (Game.parts) Game.parts.spark(this.x + this.w / 2, this.y + this.h / 2, '#ffffff', 5);
    if (this.atk === 1) { this.atk = 0; this.atkCd = .45; }          // a hit interrupts a wind-up
    const cx = this.x + this.w / 2; this.vx = (cx < fromX ? -1 : 1) * 110 * kb; this.vy = this.def.ai === 'swim' ? 0 : -110;
    if (this.def.dmg) this.anger = 10; else this.fear = 5;
    if (this.hp <= 0) { if (this.def.explodes && !this.noBoom) { this.fuse = 1; this.hp = 1; } else this.dead = true; }   // bomb imps start a 1s fuse
  }
  collide(axis, W) {
    const T = Game.Config.TILE, vx = this.vx, vy = this.vy; let hit = false;     // signs captured: stacked tiles must not flip the push direction
    const x0 = Math.floor(this.x / T), x1 = Math.floor((this.x + this.w - 1e-4) / T), y0 = Math.floor(this.y / T), y1 = Math.floor((this.y + this.h - 1e-4) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!W.isSolid(tx, ty)) continue; hit = true;
      if (axis === 'x') { if (vx > 0) this.x = tx * T - this.w; else if (vx < 0) this.x = (tx + 1) * T; this.vx = 0; }
      else { if (vy > 0) { this.y = ty * T - this.h; this.onGround = true; } else if (vy < 0) this.y = (ty + 1) * T; this.vy = 0; }
    }
    return hit;
  }
  update(dt, G) {
    const P = G.player, d = this.def;
    this.px = this.x; this.py = this.y;
    this.t += dt; this.timer -= dt; this.atkCd -= dt;
    for (const k of ['hurt', 'anger', 'fear', 'barT', 'heartT', 'glow', 'burn', 'squash', 'alert', 'castFlash', 'recoil']) this[k] = Math.max(0, this[k] - dt);
    if (this.fuse > 0) {      // lit fuse: stand still, then boom
      const W = G.world; this.fuse -= dt; this.vx *= Math.pow(.01, dt); this.vy = Math.min(this.vy + 900 * dt, 500);
      this.x += this.vx * dt; this.collide('x', W); this.onGround = false; this.y += this.vy * dt; this.collide('y', W);
      if (this.fuse <= 0) { this.dead = true; this.boom = true; }
      return;
    }
    const px = P.x + P.w / 2, py = P.y + P.h / 2, cx = this.x + this.w / 2, cy = this.y + this.h / 2, dx = px - cx, dist = Math.hypot(dx, py - cy);
    if (d.ai === 'fly') this.fly(dt, G, px, py, cx, cy, dist);
    else if (d.ai === 'swim') this.swim(dt, G, dx, dist, cx, cy);
    else this.ground(dt, G, px, py, cx, cy, dx, dist);
  }
  ground(dt, G, px, py, cx, cy, dx, dist) {
    const d = this.def, W = G.world, P = G.player, T = Game.Config.TILE, B = Game.B;
    let dir = this.dir, speed = d.speed, mode = 'wander';
    if (this.tamed) {
      mode = 'follow'; const ax = Math.abs(dx);
      if (dist > 520) { this.x = px - this.w / 2 - 12 * P.facing; this.y = py - this.h; this.vx = this.vy = 0; this.px = this.x; this.py = this.y; return; }
      dir = ax > 34 ? Math.sign(dx) : 0; speed = d.speed * (ax > 110 ? 2.2 : 1.6);
    } else if (d.hostile && dist < d.aggro) {
      mode = 'chase'; this.alert = .25;
      if (d.caster) {       // wizards keep their distance and throw poison
        dir = dist < d.keep - 25 ? (dx > 0 ? -1 : 1) : dist > d.keep + 30 ? Math.sign(dx) : 0;
        this.castT -= dt; if (this.castT <= 0 && dist < d.range) { G.shoot(this, px, py); this.castFlash = .2; this.recoil = .15; this.castT = 2.2 + Math.random() * .8; }
      } else { dir = Math.abs(dx) > 3 ? Math.sign(dx) : 0; speed *= 1.3; }
    } else if (this.anger > 0 && d.dmg) { mode = 'chase'; dir = Math.abs(dx) > 3 ? Math.sign(dx) : 0; speed *= 1.7; }
    else if (this.fear > 0 || (d.temper === 'skittish' && dist < d.fleeR)) { mode = 'flee'; dir = Math.abs(dx) < 1 ? this.facing : dx > 0 ? -1 : 1; speed *= 1.8; }
    else { if (this.timer <= 0) { this.dir = [-1, 0, 0, 1][Math.random() * 4 | 0]; this.timer = 1.2 + Math.random() * 3; } dir = this.dir; }
    if (dir && mode === 'wander') {       // don't wander into liquids or off tall drops
      const ax = Math.floor((cx + dir * (this.w / 2 + 5)) / T), fr = Math.floor((this.y + this.h - 1) / T), t0 = W.tileAt(ax, fr);
      let drop = true; for (let k = 1; k <= 3; k++) if (W.isSolid(ax, fr + k)) { drop = false; break; }
      if (t0 === B.WATER || (t0 === B.LAVA && !d.lavaImmune) || drop) { this.dir = -dir; dir = 0; this.timer = 1 + Math.random() * 2; }
    }
    if (this.atk === 1 || this.atk === 3) dir = 0;            // rooted during wind-up and recovery
    const here = W.tileAt(Math.floor(cx / T), Math.floor(cy / T)), wet = here === B.WATER || here === B.LAVA;
    if (dir) this.facing = dir;
    if (d.caster && mode !== 'wander') this.facing = dx > 0 ? 1 : -1;
    if (d.hop) {
      this.hopT -= dt;
      if (this.onGround) { this.vx *= Math.pow(.0005, dt); if (dir && this.hopT <= 0) { this.vy = -175; this.vx = dir * speed * 2.4; this.hopT = (mode === 'flee' ? .25 : .5) + Math.random() * .7; } }
    } else this.vx += (dir * speed * (wet ? .6 : 1) - this.vx) * Math.min(1, 8 * dt);
    if (wet) this.vy += (-45 - this.vy) * Math.min(1, 3 * dt); else this.vy = Math.min(this.vy + 900 * dt, 500);
    this.x += this.vx * dt; const blocked = this.collide('x', W);
    if (blocked && this.onGround && dir && !d.hop) this.vy = -210;      // hop up a one-tile step
    const wasG = this.gnd, pvy = this.vy;
    this.onGround = false; this.y += this.vy * dt; this.collide('y', W);
    if (this.onGround && !wasG && pvy > 110) {       // landing squash + dust
      this.squash = .12; if (Game.parts && d.h >= 5) Game.parts.dust(cx, this.y + this.h, 0, 2, '#b8a890');
    }
    this.gnd = this.onGround; this.phase += Math.abs(this.vx) * dt * .15;      // stride follows ground speed
    if (here === B.LAVA && !d.lavaImmune) { this.hp -= 12 * dt; if (this.hp <= 0) { this.dead = true; this.noDrops = true; } }
    if (this.y > Game.Config.WORLD_H * T) { this.dead = true; this.noDrops = true; }
    if (d.dmg && (this.anger > 0 || d.hostile)) this.melee(dt, G, cx, cy);
  }
  // Melee attack: telegraphed wind-up (rear back, "!"), then a lunging strike. Damage lands at the strike only if you're
  // still in reach, so you can dodge by moving away during the wind-up. A hit on the mob during wind-up staggers it.
  melee(dt, G, cx, cy) {
    const d = this.def, P = G.player, PT = Game.parts, reach = d.reach || 6;
    const gapX = Math.abs(P.x + P.w / 2 - cx) - (this.w + P.w) / 2, gapY = Math.abs(P.y + P.h / 2 - cy) - (this.h + P.h) / 2;
    if (this.atk === 0) {
      if (gapX < reach && gapY < 4 && this.atkCd <= 0) { this.atk = 1; this.atkT = d.windup || .3; this.facing = P.x + P.w / 2 > cx ? 1 : -1; }
      return;
    }
    this.atkT -= dt; if (this.atk === 1) this.vx *= .8;
    if (this.atkT > 0) return;
    if (this.atk === 1) {
      this.atk = 2; this.atkT = d.strike || .14; this.vx = this.facing * (d.lunge || 80);
      if (gapX < reach + 6 && gapY < 6) P.damage(d.dmg, cx);
      if (PT) PT.slash(cx, cy, this.facing, 'claw', d.col || '#ffffff', false);
    } else if (this.atk === 2) { this.atk = 3; this.atkT = d.recover || .35; }
    else { this.atk = 0; this.atkCd = .5 + Math.random() * .3; }
  }
  swim(dt, G, dx, dist, cx, cy) {
    const d = this.def, W = G.world, T = Game.Config.TILE, B = Game.B;
    const inW = W.tileAt(Math.floor(cx / T), Math.floor(cy / T)) === B.WATER;
    this.phase += dt * (3 + Math.abs(this.vx) * .08);
    if (!inW) { this.vy = Math.min(this.vy + 700 * dt, 400); this.vx *= .98; this.x += this.vx * dt; this.collide('x', W); this.y += this.vy * dt; this.collide('y', W); return; }
    let sp = d.speed; const scared = this.fear > 0 || dist < d.fleeR;
    if (scared) { this.dir = dx > 0 ? -1 : 1; sp *= 2; }
    else if (this.timer <= 0) { this.dir = Math.random() < .5 ? -1 : 1; this.vyT = (Math.random() - .5) * 26; this.timer = 1.5 + Math.random() * 3; }
    this.vx += (this.dir * sp - this.vx) * Math.min(1, 3 * dt); this.vy += (this.vyT - this.vy) * Math.min(1, 3 * dt);
    this.facing = this.dir || this.facing;
    const nx = this.x + this.vx * dt, ny = this.y + this.vy * dt;
    if (W.tileAt(Math.floor((nx + this.w / 2) / T), Math.floor((ny + this.h / 2) / T)) === B.WATER) { this.x = nx; this.y = ny; }
    else { this.dir = -this.dir; this.vx = -this.vx; this.vyT = -this.vyT; this.vy = -this.vy * .5; this.timer = 1 + Math.random() * 2; }
  }
  fly(dt, G, px, py, cx, cy, dist) {
    const d = this.def, P = G.player, W = G.world, T = Game.Config.TILE; let tx, ty, sp = d.speed;
    if (dist < 150) {
      tx = px + Math.cos(this.t * 1.3 + this.seed) * 28; ty = py - 20 + Math.sin(this.t * 1.9 + this.seed) * 8; sp *= 1.6;
      this.healT += dt; if (dist < 60 && P.health < P.maxHealth && this.healT >= 1.6) { P.heal(3); this.healT = 0; this.glow = .6; }
    } else {
      if (this.timer <= 0 || this.wx === undefined) { this.wx = cx + (Math.random() - .5) * 120; this.wy = cy + (Math.random() - .5) * 50; this.timer = 2 + Math.random() * 3; }
      tx = this.wx; ty = this.wy; sp *= .5;
    }
    if (Game.parts && Math.random() < dt * 10) Game.parts.emit({ x: cx, y: cy + 3, vy: 6, life: .5, size: 1, color: '#fff8d0', glow: true });
    const ax = tx - cx, ay = ty - cy, len = Math.hypot(ax, ay) || 1, want = Math.min(sp, len * 3);
    this.vx += (ax / len * want - this.vx) * Math.min(1, 4 * dt); this.vy += (ay / len * want - this.vy) * Math.min(1, 4 * dt);
    if (Math.abs(this.vx) > 3) this.facing = this.vx > 0 ? 1 : -1;
    const nx = this.x + this.vx * dt, ny = this.y + this.vy * dt;
    if (W.isSolid(Math.floor((nx + this.w / 2) / T), Math.floor((ny + this.h / 2) / T))) { this.vx *= -.3; this.vy = -30; } else { this.x = nx; this.y = ny; }
  }
};

Game.Mobs = class {
  constructor(world, player, drops, dn) { Object.assign(this, { world, player, drops, dn, list: [], shots: [], fx: [], spawnT: 1, cache: {}, testIdx: 0 }); }
  static label(m) {
    const d = m.def;
    return d.explodes ? `${d.name} · hostile — explodes shortly after dying` : d.hostile ? `${d.name} · hostile — night monster`
      : d.friendly ? `${d.name} · friendly — heals you` : m.tamed ? `${d.name} · tamed` : d.tame ? `${d.name} · wild — feed it food to tame`
      : d.dmg ? `${d.name} · neutral — fights back if attacked` : `${d.name} · skittish`;
  }
  count(id) { return this.list.reduce((a, m) => a + (m.def.id === id ? 1 : 0), 0); }
  at(wx, wy) { for (const m of this.list) if (wx >= m.x - 2 && wx <= m.x + m.w + 2 && wy >= m.y - 2 && wy <= m.y + m.h + 2) return m; return null; }
  trySpawn() {
    const C = Game.Config, T = C.TILE, W = this.world, P = this.player, B = Game.B;
    const hostiles = this.list.filter(m => m.def.hostile).length, others = this.list.filter(m => !m.tamed && !m.def.hostile).length;
    const wantHostile = this.dn && this.dn.isNight && hostiles < Game.diff.cap && Math.random() < .65;      // monsters only appear at night
    if (!wantHostile && others >= 14) return;
    const tx = Math.floor((P.x + P.w / 2) / T) + (Math.random() < .5 ? -1 : 1) * (24 + (Math.random() * 26 | 0));
    const cx = Math.floor(tx / C.CHUNK_W), ch = W.chunks.get(cx); if (!ch) return;
    const lx = tx - cx * C.CHUNK_W, h = ch.heights[lx], bio = Game.Biomes[ch.biomes[lx]].id, water = h >= C.SEA;
    const cand = Object.values(Game.MobDefs).filter(d => (wantHostile ? d.hostile : !d.hostile && d.biomes.includes(bio)) && (d.ai === 'swim' ? water : !water) && this.count(d.id) < d.cap);
    if (!cand.length) return;
    let r = Math.random() * cand.reduce((a, d) => a + d.weight, 0), d = cand[0];
    for (const c of cand) { r -= c.weight; if (r <= 0) { d = c; break; } }
    if (d.hostile) for (let ax = tx - 8; ax <= tx + 8; ax++) for (let ay = h - 8; ay <= h; ay++) if (W.tileAt(ax, ay) === B.TORCH) return;     // torchlight keeps monsters from spawning
    const x = tx * T + (T - d.w) / 2; let y;
    if (d.ai === 'swim') { const ty = C.SEA + 1 + Math.floor(Math.random() * Math.max(1, h - C.SEA - 3)); if (W.tileAt(tx, ty) !== B.WATER) return; y = ty * T; }
    else if (d.ai === 'fly') y = (h - 5 - (Math.random() * 4 | 0)) * T;
    else { const a = W.tileAt(tx, h - 1); if (Game.Blocks.solid[a] || Game.Blocks.liquid[a]) return; y = h * T - d.h - 1; }
    this.list.push(new Game.Mob(d, x, y, Math.random() * d.variants | 0));
  }
  spawnTest() {     // debug: cycle through every land/air mob next to the player
    const defs = Object.values(Game.MobDefs).filter(d => d.ai !== 'swim'), d = defs[this.testIdx++ % defs.length], P = this.player;
    this.list.push(new Game.Mob(d, P.x + P.facing * 60, P.y - 8)); return d;
  }
  kill(m) {
    const x = m.x + m.w / 2, y = m.y + m.h / 2;
    if (!m.noDrops) for (const [id, lo, hi, ch] of m.def.drops) if (Math.random() < ch) this.drops.spawn(x, y, id, lo + Math.floor(Math.random() * (hi - lo + 1)));
  }
  exposed(m) { const T = Game.Config.TILE, tx = Math.floor((m.x + m.w / 2) / T); for (let ty = Math.floor(m.y / T) - 1; ty >= 0; ty--) if (this.world.isSolid(tx, ty)) return false; return true; }
  shoot(m, px, py) {      // wizard's poison bolt
    const x = m.x + m.w / 2 + m.facing * 5, y = m.y + 3, dx = px - x, dy = py - y, len = Math.hypot(dx, dy) || 1;
    const t = len / 150;     // flight time; compensate for the bolt's gravity so it arcs onto the target
    this.shots.push({ x, y, vx: dx / t, vy: (dy - 35 * t * t) / t, life: 3, owner: m });
  }
  explode(m) {
    const C = Game.Config, T = C.TILE, W = this.world, M = Game.Mining, B = Game.B, P = this.player, R = 44;
    const cx = m.x + m.w / 2, cy = m.y + m.h / 2; this.fx.push({ x: cx, y: cy, t: 0 });
    if (Game.shake) Game.shake(3.5, .3);
    if (Game.parts) { Game.parts.spark(cx, cy, '#ffb040', 26); Game.parts.puff(cx, cy, '#5a5560', 14); }
    const pd = Math.hypot(P.x + P.w / 2 - cx, P.y + P.h / 2 - cy);
    if (pd < R * 1.3) P.damage(Math.round(30 * (1 - pd / (R * 1.3))) + 8, cx);
    for (const o of this.list) if (o !== m && !o.dead && !o.tamed && !o.def.friendly && Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy) < R) o.hit(14, cx, 1, '#ffb040');   // chain reactions
    for (let ty = Math.floor((cy - R) / T); ty <= Math.floor((cy + R) / T); ty++) for (let tx = Math.floor((cx - R) / T); tx <= Math.floor((cx + R) / T); tx++) {
      const id = W.tileAt(tx, ty);
      if (!id || Game.Blocks.liquid[id] || ty >= C.WORLD_H - 3 || M.power[id] > 1 || Math.hypot((tx + .5) * T - cx, (ty + .5) * T - cy) > R) continue;   // blasts only break soft blocks
      if (Game.parts) Game.parts.debris((tx + .5) * T, (ty + .5) * T, Game.Blocks.color(id), 3);
      W.setTile(tx, ty, [W.tileAt(tx, ty - 1), W.tileAt(tx - 1, ty), W.tileAt(tx + 1, ty)].includes(B.WATER) ? B.WATER : 0);
      for (let y = ty - 1; y >= 0 && M.needsSupport[W.tileAt(tx, y)]; y--) W.setTile(tx, y, 0);
    }
  }
  update(dt) {
    const T = Game.Config.TILE, P = this.player, ptx = Math.floor(P.x / T), W = this.world;
    this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = 1; this.trySpawn(); }
    const day = this.dn && this.dn.darkness < .35;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const m = this.list[i]; m.update(dt, this);
      if (day && m.def.hostile && !m.fuse && !m.dead && this.exposed(m)) { m.burn = .25; m.hp -= 8 * dt; if (m.hp <= 0) { m.dead = true; m.noDrops = true; m.noBoom = true; } }   // sunlight burns monsters
      const PT = Game.parts;
      if (PT && m.burn > 0 && Math.random() < .5) PT.spark(m.x + m.w / 2, m.y, '#ff9a3a', 1);
      if (PT && m.fuse > 0 && Math.random() < .6) PT.spark(m.x + m.w / 2, m.y, '#ffd166', 1);
      if (m.dead) { if (PT && !m.boom) PT.puff(m.x + m.w / 2, m.y + m.h / 2, m.def.col || '#d8d8e0', 9); if (m.boom) this.explode(m); this.kill(m); this.list.splice(i, 1); }
      else if (!m.tamed && Math.abs(Math.floor(m.x / T) - ptx) > 90) this.list.splice(i, 1);
    }
    const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; Game.glows = this.shots;
      // parry: a freshly clicked sword swing sends the flame back at its caster
      if (!s.back && P.parryT > 0 && !P.dead && Math.hypot(s.x - pcx, s.y - pcy) < 28 && (s.x - pcx) * P.facing > -6) {
        const o = s.owner, face = P.facing, tx = o && !o.dead ? o.x + o.w / 2 : s.x + face * 100, ty = o && !o.dead ? o.y + o.h / 2 : s.y;
        const t = Math.max(.1, Math.hypot(tx - s.x, ty - s.y) / 260);
        Object.assign(s, { back: true, life: 3, vx: (tx - s.x) / t, vy: (ty - s.y - 35 * t * t) / t });
        if (Game.parts) Game.parts.spark(s.x, s.y, '#ffffff', 14);
        if (Game.freeze) Game.freeze(.1); if (Game.shake) Game.shake(2, .15); Game.Sound.play('parry');
      }
      s.life -= dt; s.vy += 70 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (Game.parts) Game.parts.emit({ x: s.x, y: s.y, life: .25, size: 2, color: s.back ? '#ffd166' : '#5aff5a', vy: -20, glow: true, shrink: true });
      if (s.back) {      // a returned flame hurts whatever it touches
        const m = this.list.find(m => !m.dead && !m.tamed && !m.def.friendly && s.x > m.x - 3 && s.x < m.x + m.w + 3 && s.y > m.y - 3 && s.y < m.y + m.h + 3);
        if (m) { m.hit(14, s.x - s.vx * .05, 1.6, '#ffd166'); if (Game.parts) Game.parts.spark(s.x, s.y, '#ffd166', 12); this.shots.splice(i, 1); continue; }
      }
      if (s.life <= 0 || W.isSolid(Math.floor(s.x / T), Math.floor(s.y / T))) { if (Game.parts) Game.parts.spark(s.x, s.y, '#5aff5a', 4); this.shots.splice(i, 1); continue; }
      if (!s.back && s.x > P.x - 3 && s.x < P.x + P.w + 3 && s.y > P.y - 3 && s.y < P.y + P.h + 3) { P.damage(4, s.x); P.poison = Math.min(12, P.poison + 6); this.shots.splice(i, 1); }
    }
    for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < .45);
  }
  sprite(m, white) {
    const k = m.def.id + m.variant + (m.tamed ? 't' : '') + (white ? 'w' : '');
    if (this.cache[k]) return this.cache[k];
    const fr = m.def.sprite(m.variant, m.tamed);
    return this.cache[k] = white ? fr.map(c => { const o = Game.Util.canvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return o; }) : fr;
  }
  draw(ctx, cam, alpha = 1) {
    for (const m of this.list) {
      const ix = m.px + (m.x - m.px) * alpha, iy = m.py + (m.y - m.py) * alpha;
      let sx = Math.round(ix) - cam.rx, sy = Math.round(iy) - cam.ry; if (sx < -20 || sy < -20 || sx > cam.w + 20 || sy > cam.h + 20) continue;
      const d = m.def, moving = Math.abs(m.vx) > 6;
      const f = d.ai === 'fly' ? Math.floor(m.t * 10) % 2 : d.hop ? (m.onGround ? 0 : 1) : d.ai === 'swim' ? Math.floor(m.phase) % 2 : moving ? Math.floor(m.phase) % 2 : 0;
      if (d.ai === 'fly') sy += Math.round(Math.sin(m.t * 3 + m.seed) * 1.3);           // hover bob
      else if (d.ai === 'swim') sy += Math.round(Math.sin(m.t * 2.2 + m.seed) * .8);     // gentle sway
      if (m.fuse > 0) sx += Math.round((Math.random() - .5) * 2 * (1.2 - m.fuse) * 2);   // fuse jitter
      let dh = m.h, dw = m.w, ox = 0;                                                   // squash & stretch (whole pixels)
      if (m.squash > 0 && m.h >= 5) dh = m.h - 1;
      else if (d.ai === 'ground' && !m.onGround && Math.abs(m.vy) > 120 && m.h >= 6) dh = m.h + 1;
      else if (d.ai === 'ground' && m.onGround && !moving && m.h >= 9) dh = m.h - (Math.floor(m.t * 1.7 + m.seed) % 2);    // idle breathing
      if (m.atk === 1) { ox = -m.facing * 2; if (dh >= 5) dh -= 1; }                    // wind-up: rear back and crouch
      else if (m.atk === 2) { ox = m.facing * 3; dw = m.w + 2; }                         // strike: lunge and stretch forward
      if (m.recoil > 0) ox -= m.facing * 2;                                             // wizard cast recoil
      const dy = m.h - dh; sx += ox;
      if (m.glow > 0) { ctx.fillStyle = 'rgba(255,240,160,.35)'; ctx.fillRect(sx - 3, sy - 3, m.w + 6, m.h + 6); }
      const flash = (m.fuse > 0 && Math.floor(m.t * (8 + (1 - m.fuse) * 14)) % 2 === 0) || (m.atk === 1 && m.atkT < .1);
      const spr = this.sprite(m, flash || m.hurt > .22)[f];                               // white flash on hit / just before a strike
      ctx.save();
      if (m.facing < 0) { ctx.translate(sx + m.w, sy + dy); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0, m.w, m.h, 0, 0, dw, dh); }
      else ctx.drawImage(spr, 0, 0, m.w, m.h, sx, sy + dy, dw, dh);
      ctx.restore();
      if (m.atk === 1 && Math.floor(m.t * 14) % 2 === 0) { ctx.fillStyle = '#ff4a4a'; const ex = sx + Math.floor(m.w / 2); ctx.fillRect(ex, sy - 8, 1, 3); ctx.fillRect(ex, sy - 4, 1, 1); }   // "!" telegraph
      if (d.caster && m.alert > 0 && m.castT < .5) {                                    // wizard charging a bolt
        const ox2 = m.facing > 0 ? sx + 9 : sx + m.w - 10, pulse = Math.floor(m.t * 16) % 2;
        ctx.fillStyle = 'rgba(120,255,120,.35)'; ctx.fillRect(ox2 - 2, sy, 7, 7); ctx.fillStyle = pulse ? '#e8ffe0' : '#8aff8a'; ctx.fillRect(ox2, sy + 2, 3, 3);
        if (Game.parts && Math.random() < .5) Game.parts.emit({ x: m.x + (m.facing > 0 ? 10 : m.w - 10) + (Math.random() - .5) * 14, y: m.y + 3 + (Math.random() - .5) * 14, vx: 0, vy: 0, life: .2, size: 1, color: '#7aff7a', glow: true });
      }
      if (m.castFlash > 0) { ctx.fillStyle = 'rgba(200,255,200,.6)'; ctx.fillRect(sx + (m.facing > 0 ? 7 : m.w - 11), sy - 2, 6, 6); }
      if (m.burn > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#ffd166' : '#ff7a2a'; ctx.fillRect(sx + Math.floor(Math.random() * m.w), sy - 1 - Math.floor(Math.random() * 4), 1, 2); }
      if (m.barT > 0) { ctx.fillStyle = '#2a1830'; ctx.fillRect(sx, sy - 4, m.w, 2); ctx.fillStyle = '#e23b4a'; ctx.fillRect(sx, sy - 4, Math.max(1, Math.round(m.w * m.hp / d.hp)), 2); }
      if (m.heartT > 0) { const hy = sy - 9 - Math.floor((1.6 - m.heartT) * 4); ctx.fillStyle = '#e23b4a'; ctx.fillRect(sx + m.w / 2 - 2, hy, 2, 1); ctx.fillRect(sx + m.w / 2 + 1, hy, 2, 1); ctx.fillRect(sx + m.w / 2 - 2, hy + 1, 5, 1); ctx.fillRect(sx + m.w / 2 - 1, hy + 2, 3, 1); ctx.fillRect(sx + m.w / 2, hy + 3, 1, 1); }
    }
  }
  drawFx(ctx, cam) {      // drawn after the night overlay so magic and blasts glow in the dark
    const disc = (cx, cy, r, col) => { ctx.fillStyle = col; for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); ctx.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); } };
    for (const s of this.shots) {      // flickering fireball with a soft halo
      const sx = Math.round(s.x - cam.rx), sy = Math.round(s.y - cam.ry), k = Math.floor(performance.now() / 60) % 2;
      const [outer, mid, core] = s.back ? ['255,170,40', '#ffb030', '#fff8d0'] : ['90,255,90', '#4ae84a', '#e8ffe0'];
      ctx.globalCompositeOperation = 'lighter';
      for (const [r, al] of [[11, .08], [7, .16], [5, .28]]) { ctx.fillStyle = `rgba(${outer},${al})`; disc(sx, sy, r + k, ctx.fillStyle); }
      ctx.globalCompositeOperation = 'source-over';
      disc(sx, sy, 3, mid); disc(sx, sy, 1, core); ctx.fillStyle = mid; ctx.fillRect(sx - 1 + k * 2, sy - 6 + k, 2, 3);
    }
    for (const f of this.fx) { const k = f.t / .45, r = Math.round(44 * (.3 + .9 * k)), cx = Math.round(f.x - cam.rx), cy = Math.round(f.y - cam.ry);
      ctx.globalAlpha = 1 - k; disc(cx, cy, r, '#ff7a2a'); disc(cx, cy, Math.round(r * .65), '#ffd166'); disc(cx, cy, Math.round(r * .3), '#fff8d0'); ctx.globalAlpha = 1; }
  }
};
