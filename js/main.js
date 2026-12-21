(() => {
  const C = Game.Config, T = C.TILE, B = Game.B;
  const engine = new Game.Engine(document.getElementById('game'));
  const world = new Game.World(C.SEED);
  Game.parts = new Game.Particles(); Game.dmg = new Game.DamageText();
  const player = new Game.Player(world);
  const camera = new Game.Camera(world);
  const bg = new Game.Background();
  const dn = new Game.DayNight();
  const hud = new Game.HUD();
  const inv = new Game.Inventory();
  const drops = new Game.Drops(world);
  world.onTorchPop = (x, y) => drops.spawn((x + .5) * T, (y + .5) * T, B.TORCH);
  player.inv = inv;
  const ui = new Game.UI(inv, world, player); ui.drops = drops;
  const mobs = new Game.Mobs(world, player, drops, dn); for (let i = 0; i < 14; i++) mobs.trySpawn();
  const act = new Game.Interaction(engine, world, player, camera, inv, drops, mobs);
  const info = document.getElementById('info'), tip = document.getElementById('moblabel'); let tick = 0, depth = 0, depthS = 0, biome = '';

  engine.onResize = (w, h) => { camera.resize(w, h); camera.follow(player, 0, true); camera.prepare(1); };
  camera.resize(engine.w, engine.h); camera.follow(player, 0, true); camera.prepare(1);
  bg.update(0, 0, world.gen);

  const menu = new Game.Menu({ engine, player, camera, mobs, act, ui, dn, world, inv, drops });
  const ctxS = { player, inv, act, mobs, ui, menu, dn };
  Game.Sound.hook(ctxS); menu.show('main');
  for (let i = 0; i < 180; i++) player.update(1 / 60, { isDown: () => false, wasPressed: () => false });      // land before the menu shows
  camera.follow(player, 0, true); camera.prepare(1);
  engine.update = dt => {
    Game.Sound.update(dt, ctxS);
    const inp = engine.input;
    if (menu.state === 'menu') { if (menu.el.className === 'pause' && inp.wasPressed('Escape')) menu.play(); return; }
    if (menu.state === 'play' && player.health <= 0) menu.die();
    if (menu.state !== 'play') {      // dying / dead: the world carries on, controls don't
      menu.fall(dt); dn.update(dt); world.update(player.x); drops.update(dt, { x: -1e6, y: 0, w: 0, h: 0 }, inv); mobs.update(dt);
      Game.parts.update(dt); Game.dmg.update(dt); camera.follow(player, dt); ui.update(dt); return;
    }
    if (inp.wasPressed('Escape') && !ui.open) { menu.pause(); return; }
    if ((menu.saveT -= dt) <= 0) menu.save();
    const cheat = menu.world && menu.world.cheats;
    ui.handleInput(inp);
    dn.update(dt);
    player.update(dt, inp);
    world.update(player.x);
    act.update(dt);
    drops.update(dt, player, inv);
    mobs.update(dt);
    Game.parts.update(dt); Game.dmg.update(dt);
    if (cheat && inp.wasPressed('KeyK')) player.damage(10);            // test keys
    if (cheat && inp.wasPressed('KeyL')) player.heal(10);
    if (cheat && inp.wasPressed('KeyJ')) player.hunger = Math.max(0, player.hunger - 25);      // test: make yourself hungry
    if (cheat && inp.wasPressed('KeyG')) [[B.LOG, 20], [B.STONE, 40], [B.COPPER, 12], [B.IRON, 12], [B.SAND, 6], [Game.I.RAW_MEAT, 4], [Game.I.APPLE, 3], [Game.I.IRON_SWORD, 1], [B.TORCH, 20], [164, 1], [165, 1], [166, 1], [167, 1]].forEach(([id, n]) => inv.add(id, n));
    if (cheat && inp.wasPressed('KeyM')) mobs.spawnTest();
    if (cheat && inp.wasPressed('KeyT')) dn.skip();
    if (cheat && inp.wasPressed('KeyN')) { player.teleport(world.gen.nextBiomeX(Math.floor(player.x / T))); camera.follow(player, 0, true); }
    else camera.follow(player, dt);
    const tx = Math.floor((player.x + player.w / 2) / T);
    bg.update(dt, tx, world.gen);
    ui.update(dt);
    depthS += (depth - depthS) * Math.min(1, 3 * dt);
    if (act.mob) { const mm = inp.mouse; tip.style.display = 'block'; tip.textContent = Game.Mobs.label(act.mob); tip.style.transform = `translate(${mm.x + 14}px,${mm.y + 14}px)`; } else tip.style.display = 'none';
    if (++tick % 10 === 0) {
      const col = world.gen.column(tx); depth = Math.floor((player.y + player.h) / T) - col.h; biome = Game.Biomes[col.b].name;
      info.textContent = `${biome}\n${dn.clock()}  ${dn.isNight ? 'night' : dn.darkness > .3 ? 'dusk/dawn' : 'day'}  (day ${dn.day})\nx ${tx}   depth ${depth}${player.poison > 0 ? '\nPOISONED ' + Math.ceil(player.poison) + 's' : ''}`;
    }
  };
  engine.render = (ctx, alpha) => {            // alpha = progress between physics steps: smooth on any refresh rate
    camera.prepare(alpha);
    bg.draw(ctx, camera, dn); world.draw(ctx, camera); drops.draw(ctx, camera); mobs.draw(ctx, camera, alpha); menu.drawPlayer(ctx, camera, alpha); if (menu.state === 'play') act.draw(ctx, camera);
    Game.parts.draw(ctx, camera, false);
    dn.drawOverlay(ctx, camera.w, camera.h, Math.round(player.dx + player.w / 2 - camera.rx), Math.round(player.dy + player.h / 2 - camera.ry), depthS, world, camera, menu.state === 'play' && inv.selected()?.id === B.TORCH);
    mobs.drawFx(ctx, camera); Game.parts.draw(ctx, camera, true); Game.dmg.draw(ctx, camera, alpha); if (menu.state === 'play') { hud.draw(ctx, player);
      if (player.air < 15) for (let i = 0; i < Math.ceil(player.air / 1.5); i++) { const x = 6 + i * 10; ctx.fillStyle = '#1a1020'; ctx.fillRect(x + 1, 40, 6, 8); ctx.fillRect(x, 41, 8, 6); ctx.fillStyle = '#6ac8ff'; ctx.fillRect(x + 1, 41, 6, 6); ctx.fillStyle = '#e8faff'; ctx.fillRect(x + 2, 42, 2, 2); }
      for (let i = 0, d = inv.defense() * 10; i < Math.round(d); i++) { const x = 6 + i * 10; ctx.fillStyle = '#1a1020'; ctx.fillRect(x, 30, 8, 8); ctx.fillStyle = '#b8bcc4'; ctx.fillRect(x + 1, 31, 6, 4); ctx.fillRect(x + 2, 35, 4, 1); ctx.fillRect(x + 3, 36, 2, 1); } }
  };
  engine.start();
})();
