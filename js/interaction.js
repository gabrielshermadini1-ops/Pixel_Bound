// Mouse interaction: hold LMB to mine (needs pickaxe tier), RMB to place the selected block.
Game.Interaction = class {
  constructor(engine, world, player, camera, inv, drops, mobs) {
    Object.assign(this, { engine, world, player, camera, inv, drops, mobs }); this.mob = null; this.atkCd = 0; this.swingPh = 0; this.debT = 0; this.combo = 0; this.comboT = 0; this.hits = [];
    this.prog = 0; this.tx = null; this.ty = null; this.placeCd = 0; this.t = 0; this.active = false; this.blocked = false; this.inReach = false;
    this.hover = { tx: 0, ty: 0 };
    const r = Game.Util.rng(77), segs = [];     // crack overlay stages
    for (let i = 0; i < 16; i++) { let x = 3 + (r() * 10 | 0), y = 3 + (r() * 10 | 0); const dx = r() < .5 ? -1 : 1, dy = r() < .5 ? -1 : 1, s = [];
      for (let k = 0; k < 4 + (r() * 3 | 0); k++) { s.push([x, y]); if (r() < .6) x += dx; else y += dy; } segs.push(s); }
    this.cracks = [1, 2, 3, 4].map(st => { const c = Game.Util.canvas(16, 16), g = c.getContext('2d'); g.fillStyle = 'rgba(8,4,14,.7)';
      segs.slice(0, st * 4).forEach(s => s.forEach(([x, y]) => g.fillRect(x, y, 1, 1))); return c; });
  }
  update(dt) {
    this.comboT -= dt; this.resolveHits(dt);
    const P0 = this.player, m0 = this.engine.input.mouse, clicked = m0.left && !this.wasLeft; this.wasLeft = m0.left;
    P0.parryT = Math.max(0, (P0.parryT || 0) - dt); this.parryCd = Math.max(0, (this.parryCd || 0) - dt);
    if (clicked && this.parryCd <= 0 && this.inv.tool().sword) { P0.parryT = .22; this.parryCd = .4; }      // timing matters: holding doesn't parry
    this._update(dt);
    const P = this.player, it = this.inv.selected();
    this.swingPh = this.active ? (this.swingPh + dt * 3.6) % 1 : 0;      // drives the player's arm swing
    P.swing = this.active && !P.atk ? this.swingPh : -1; P.held = it ? { icon: it.icon, tool: it.kind === 'tool' } : null;
  }
  _update(dt) {
    const C = Game.Config, T = C.TILE, M = Game.Mining, e = this.engine, m = e.input.mouse, P = this.player;
    this.t += dt; this.atkCd -= dt; this.placeCd -= dt;
    const wx = this.camera.rx + m.x * e.dpr / e.scale, wy = this.camera.ry + m.y * e.dpr / e.scale;
    const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
    this.hover = { tx, ty };
    const cx = P.x + P.w / 2, cy = P.y + P.h / 2;
    this.inReach = Math.hypot((tx + .5) * T - cx, (ty + .5) * T - cy) <= 5 * T;
    this.active = false; this.blocked = false;
    const mob = this.mob = this.mobs.at(wx, wy);      // mobs take priority over blocks under the cursor
    if (mob && Math.hypot(mob.x + mob.w / 2 - cx, mob.y + mob.h / 2 - cy) <= 5 * T) {
      this.prog = 0; this.tx = null;
      if (m.left && this.atkCd <= 0) this.attack(mob, wx >= cx ? 1 : -1);
      if (m.right && this.placeCd <= 0 && this.feedMob(mob)) { this.placeCd = .4; this.active = true; }
      if (this.active) P.facing = wx >= cx ? 1 : -1;
      return;
    }
    const id = this.world.tileAt(tx, ty);
    const breakable = id !== 0 && !Game.Blocks.liquid[id] && ty < C.WORLD_H - 3;
    if (m.left && this.inv.tool().sword && (P.parryT > 0 || !breakable || !this.inReach)) {      // swords can swing at thin air
      this.prog = 0; this.tx = null; this.active = true; P.facing = wx >= cx ? 1 : -1;
      if (this.atkCd <= 0) this.attack(null, P.facing);
      return;
    }
    if (m.left && this.inReach && breakable) {
      const tool = this.inv.tool(); this.blocked = M.power[id] > tool.power;
      if (this.tx !== tx || this.ty !== ty) { this.tx = tx; this.ty = ty; this.prog = 0; }
      if (!this.blocked) { this.prog += dt * tool.speed; this.active = true; this.debT -= dt;
        if (this.debT <= 0 && Game.parts) { this.debT = .1; Game.parts.debris((tx + .5) * T, (ty + .5) * T, Game.Blocks.color(id), 2); }
        if (this.prog >= M.hard[id]) { this.breakBlock(tx, ty, id); this.prog = 0; } }
    } else { this.prog = 0; this.tx = null; }
    if (m.right && this.placeCd <= 0) {
      if (this.tryEquip()) { this.placeCd = .3; m.right = false; }
      else if (this.tryEat()) { this.placeCd = .5; this.active = true; }
      else if (this.inReach && this.tryPlace(tx, ty)) { this.placeCd = .15; this.active = true; }
    }
    if (this.active) P.facing = wx >= cx ? 1 : -1;
  }
  // Attacks: swords chain a 3-hit combo (slash, backhand slash, finishing stab); pickaxes chop; bare hands punch.
  attack(mob, face) {
    const P = this.player, tl = this.inv.tool(), kind = tl.sword ? 'sword' : tl.pick ? 'pick' : 'fist';
    this.combo = this.comboT > 0 ? (this.combo + 1) % 3 : 0;
    const last = this.combo === 2, style = { sword: ['slash1', 'slash2', 'stab'], pick: ['chop', 'chop', 'chop'], fist: ['punch', 'punch', 'punch'] }[kind][this.combo];
    const mult = last ? (kind === 'sword' ? 1.6 : 1.4) : 1, dur = kind === 'sword' ? (last ? .34 : .26) : kind === 'pick' ? .34 : .24;
    this.atkCd = dur + .04; this.comboT = .75; this.active = true;
    P.facing = face; P.atk = { style, t: 0, dur, last };
    if (style === 'stab') P.vx += face * 60;                                   // step into the thrust
    if (mob) this.hits.push({ t: dur * .42, mob, dmg: Math.max(1, Math.round((tl.dmg || 1 + tl.power) * mult)), last });      // damage lands mid-swing
    if (Game.parts) Game.parts.slash(P.x + P.w / 2, P.y + 6, face, style, tl.col || '#e8eef8', last);
  }
  resolveHits(dt) {
    const P = this.player, T = Game.Config.TILE, cx = P.x + P.w / 2, cy = P.y + P.h / 2;
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i]; h.t -= dt; if (h.t > 0) continue;
      this.hits.splice(i, 1); const m = h.mob;
      if (m.dead || !this.mobs.list.includes(m) || Math.hypot(m.x + m.w / 2 - cx, m.y + m.h / 2 - cy) > 6 * T) continue;
      m.hit(h.dmg, cx, h.last ? 1.8 : 1);
      if (Game.parts) Game.parts.spark(m.x + m.w / 2, m.y + m.h / 2, h.last ? '#ffd166' : '#ffffff', h.last ? 10 : 6);
      if (Game.freeze) Game.freeze(h.last ? .09 : .045);                    // hit-stop
      if (Game.shake) Game.shake(h.last ? 2.4 : .9, .12);
    }
  }
  feedMob(mob) {
    const it = this.inv.selected(); if (!it || it.kind !== 'food' || !mob.def.tame || mob.tamed) return false;
    this.inv.remove(it.id, 1); mob.tamed = true; mob.heartT = 1.6; mob.anger = 0; mob.fear = 0; return true;
  }
  tryEquip() {      // right-click with armor in hand swaps it with what you wear
    const inv = this.inv, it = inv.selected(); if (!it || it.kind !== 'armor') return false;
    const old = inv.armor[it.armor.slot]; inv.armor[it.armor.slot] = inv.slots[inv.sel]; inv.slots[inv.sel] = old; inv.dirty = true; return true;
  }
  tryEat() {
    const it = this.inv.selected(), P = this.player; if (!it || it.kind !== 'food' || !P.canEat(it)) return false;
    P.eat(it); this.inv.remove(it.id, 1); return true;
  }
  breakBlock(tx, ty, id) {
    const W = this.world, B = Game.B, T = Game.Config.TILE, M = Game.Mining;
    const near = [W.tileAt(tx, ty - 1), W.tileAt(tx - 1, ty), W.tileAt(tx + 1, ty)];
    W.setTile(tx, ty, near.includes(B.WATER) ? B.WATER : near.includes(B.LAVA) ? B.LAVA : 0);
    if (Game.parts) Game.parts.debris((tx + .5) * T, (ty + .5) * T, Game.Blocks.color(id), 9);
    const bonus = M.bonus(id); if (bonus) for (const [item, ch] of bonus) if (Math.random() < ch) this.drops.spawn((tx + .5) * T, (ty + .5) * T, item);      // fruit
    const d = M.drop(id); if (d) this.drops.spawn((tx + .5) * T, (ty + .5) * T, d);
    for (let y = ty - 1; y >= 0; y--) {      // plants, cactus and stations resting on it fall off too
      const a = W.tileAt(tx, y); if (!M.needsSupport[a]) break;
      W.setTile(tx, y, 0); const dd = M.drop(a); if (dd) this.drops.spawn((tx + .5) * T, (y + .5) * T, dd);
    }
  }
  tryPlace(tx, ty) {
    const W = this.world, B = Game.B, T = Game.Config.TILE, P = this.player, bl = Game.Blocks;
    const it = this.inv.selected(); if (!it || it.kind !== 'block') return false;
    const cur = W.tileAt(tx, ty), k = bl.list[cur].kind;
    if (!(cur === 0 || bl.liquid[cur] || k === 'plant' || k === 'reed' || k === 'vine')) return false;
    const solid = bl.solid[it.id] === 1;
    if (solid && tx * T < P.x + P.w && (tx + 1) * T > P.x && ty * T < P.y + P.h && (ty + 1) * T > P.y) return false;   // not inside the player
    if (it.id === B.TORCH && bl.liquid[cur]) return false;
    const sup = it.id === B.TORCH ? W.torchHolds(tx, ty) : solid ? [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => W.isSolid(tx + a, ty + b)) : W.isSolid(tx, ty + 1);
    if (!sup) return false;
    W.setTile(tx, ty, it.id); this.inv.remove(it.id, 1);
    if (Game.parts) Game.parts.puff((tx + .5) * T, (ty + .5) * T, Game.Blocks.color(it.id), 3);
    return true;
  }
  draw(ctx, cam) {
    const T = Game.Config.TILE, { tx, ty } = this.hover, sx = tx * T - cam.rx, sy = ty * T - cam.ry;
    if (this.prog > 0 && this.tx === tx && this.ty === ty) {
      const st = Math.min(4, Math.floor(this.prog / Game.Mining.hard[this.world.tileAt(tx, ty)] * 5));
      if (st > 0) ctx.drawImage(this.cracks[st - 1], sx, sy);
    }
    if (this.mob) { const mb = this.mob; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(mb.x) - cam.rx - .5, Math.round(mb.y) - cam.ry - .5, mb.w + 1, mb.h + 1); }
    else {
    ctx.strokeStyle = !this.inReach ? 'rgba(255,255,255,.25)' : this.blocked ? 'rgba(255,90,90,.9)' : 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1; ctx.strokeRect(sx + .5, sy + .5, T - 1, T - 1); }
  }
};
