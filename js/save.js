// World saves in localStorage, plus difficulty settings.
Game.DIFFS = {      // dmg: damage from monsters, hunger: drain speed, cap: night monsters, starve: health where starving stops
  Peaceful: { dmg: 0, hunger: 0, cap: 0, starve: 100 }, Easy: { dmg: .6, hunger: .7, cap: 4, starve: 10 },
  Normal: { dmg: 1, hunger: 1, cap: 9, starve: 10 }, Hard: { dmg: 1.5, hunger: 1.4, cap: 14, starve: 0 }
};
Game.diff = Game.DIFFS.Normal;
Game.Save = {
  list() { try { return JSON.parse(localStorage.getItem('pb-worlds')) || []; } catch (e) { return []; } },
  read(id) { try { return JSON.parse(localStorage.getItem('pb-world-' + id)); } catch (e) { return null; } },
  write(data) {
    try {
      const raw = localStorage.getItem('pb-worlds'), all = raw ? JSON.parse(raw) : [];      // a broken index throws, so it is never overwritten
      localStorage.setItem('pb-world-' + data.id, JSON.stringify(data));
      const row = { id: data.id, name: data.name, diff: data.diff, day: data.day, saved: Date.now() };
      localStorage.setItem('pb-worlds', JSON.stringify([row, ...all.filter(w => w.id !== data.id)])); return true;
    } catch (e) { return false; }
  },
  remove(id) { try { localStorage.setItem('pb-worlds', JSON.stringify(this.list().filter(w => w.id !== id))); localStorage.removeItem('pb-world-' + id); } catch (e) {} },
  snapshot(meta, { world, player: P, inv, dn, drops, mobs }) {
    return { ...meta, v: 1, time: dn.time, day: dn.day, edits: world.serialize().edits,
      player: P.dead || P.health <= 0 ? null : { x: P.x, y: P.y, health: P.health, hunger: P.hunger, poison: P.poison },
      inv: inv.slots, armor: inv.armor, sel: inv.sel, cursor: inv.cursor,
      drops: drops.list.map(d => [d.x, d.y, d.id, d.n]), pets: mobs.list.filter(m => m.tamed).map(m => [m.def.id, m.x, m.y, m.hp]) };
  },
  apply(data, G) {      // reset everything in place, then restore what was saved
    const { world, player: P, inv, dn, drops, mobs, act, ui, camera } = G, T = Game.Config.TILE;
    Game.diff = Game.DIFFS[data.diff] || Game.DIFFS.Normal;
    world.seed = data.seed; world.gen = new Game.WorldGen(data.seed); world.chunks.clear();
    world.edits = new Map((data.edits || []).map(([cx, list]) => [cx, new Map(list)]));
    Game.parts = new Game.Particles(); Game.dmg = new Game.DamageText();
    Object.assign(P, { dead: false, health: P.maxHealth, hunger: P.maxHunger, poison: 0, hurt: 0, invuln: 3, atk: null, eatT: 0 });
    P.respawn();
    if (data.player) { Object.assign(P, data.player); P.px = P.x; P.py = P.y; world.preload(P.x); }
    inv.slots = Array.from({ length: 30 }, (_, i) => (data.inv && data.inv[i]) || null); inv.armor = [0, 1, 2, 3].map(i => data.armor?.[i] || null); inv.sel = data.sel || 0; inv.cursor = data.cursor || null; inv.dirty = true;
    ui.toggle(false); ui.prevSlots = inv.slots.map(s => s && { id: s.id, n: s.n });
    dn.time = data.time ?? .08; dn.day = data.day || 1;
    drops.list = (data.drops || []).map(([x, y, id, n]) => ({ x, y, id, n, vx: 0, vy: 0, age: 0, delay: .35 }));
    mobs.list = (data.pets || []).map(([id, x, y, hp]) => Object.assign(new Game.Mob(Game.MobDefs[id], x, y), { tamed: true, hp }));
    mobs.shots = []; mobs.fx = []; for (let i = 0; i < 14; i++) mobs.trySpawn();
    act.hits = []; act.prog = 0; act.tx = null; act.mob = null;
    for (let i = 0; i < 180; i++) P.update(1 / 60, { isDown: () => false, wasPressed: () => false });
    camera.follow(P, 0, true); camera.prepare(1);
  }
};
