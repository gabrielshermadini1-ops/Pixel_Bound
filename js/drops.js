// Dropped item entities: pop out of broken blocks, fall, and get magnetised into the inventory.
Game.Drops = class {
  constructor(world) { this.world = world; this.list = []; }
  spawn(x, y, id, n = 1) {
    if (this.list.length > 300) this.list.shift();
    this.list.push({ x, y, vx: (Math.random() - .5) * 80, vy: -110, id, n, age: 0, delay: .35 });
  }
  update(dt, P, inv) {
    const T = Game.Config.TILE, W = this.world, px = P.x + P.w / 2, py = P.y + P.h / 2;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const d = this.list[i]; d.age += dt; d.delay -= dt;
      if (d.age > 300 || d.y > W.h * T) { this.list.splice(i, 1); continue; }
      const dx = px - d.x, dy = py - d.y, dist = Math.hypot(dx, dy);
      if (d.delay <= 0 && dist < 44 && inv.canAdd(d.id)) {
        if (dist < 8) { const left = inv.add(d.id, d.n); if (Game.parts) Game.parts.spark(d.x, d.y, '#fff8d0', 4); if (!left) { this.list.splice(i, 1); continue; } d.n = left; }
        else { d.x += dx / dist * 260 * dt; d.y += dy / dist * 260 * dt; d.vx = d.vy = 0; continue; }
      }
      d.vy = Math.min(d.vy + 700 * dt, 300); d.vx *= Math.pow(.02, dt);
      const nx = d.x + d.vx * dt; if (!W.isSolid(Math.floor(nx / T), Math.floor(d.y / T))) d.x = nx; else d.vx = 0;
      const ny = d.y + d.vy * dt;
      if (W.isSolid(Math.floor(d.x / T), Math.floor((ny + 4) / T))) { d.y = Math.floor((ny + 4) / T) * T - 4; d.vy = 0; } else d.y = ny;
    }
  }
  draw(ctx, cam) {
    for (const d of this.list) {
      const sx = Math.round(d.x - 4 - cam.rx), sy = Math.round(d.y - 8 - cam.ry + (d.vy === 0 ? Math.sin(d.age * 4) * 1.5 : 0));
      if (sx < -8 || sy < -8 || sx > cam.w || sy > cam.h) continue;
      ctx.drawImage(Game.Items.byId[d.id].icon, sx, sy, 8, 8);
    }
  }
};
