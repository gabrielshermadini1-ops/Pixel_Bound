// Main menu, pause, death animation and death screen. state: menu | play | dying | dead
Game.Menu = class {
  constructor(G) {
    this.G = G; this.state = 'menu'; this.t = 0; this.world = null; this.saveT = 0;
    this.el = document.getElementById('screen');
    this.el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); this[b.dataset.a](b.dataset.id, b); } });
    this.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') this.create(); });
    addEventListener('beforeunload', () => this.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
  }
  letters(text) { let i = 0; return text.split(' ').map(w => '<span class="word">' + [...w].map(c => `<i style="animation-delay:${i++ * 70}ms">${c}</i>`).join('') + '</span>').join(' '); }
  esc(s) { return String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`); }
  show(kind) {
    const btn = (a, label, id = '') => `<button data-a="${a}" data-id="${id}">${label}</button>`, w = this.world;
    const logo = `<img class="logo${kind === 'main' || kind === 'pause' ? '' : ' small'}" src="${Game.LOGO || 'assets/logo.png'}" alt="Pixelbound">`;
    const common = btn('sound', this.soundLabel()) + btn('help', 'How to play') + '<p id="help" hidden>A/D move · Space jump · Left click mine or attack · Right click place, eat or feed · E inventory and crafting · 1–0 select · Esc menu · O sound</p>';
    let html;
    if (kind === 'dead') html = `<h1>${this.letters('YOU DIED')}</h1><p>${this.G.player.cause || 'You were slain'} on day ${this.G.dn.day}. ${this.lost || 'Your items are safe.'}</p>${btn('respawn', 'Respawn')}${btn('quit', 'Save and quit')}`;
    else if (kind === 'main') html = logo + '<p>Mine. Craft. Survive the night.</p>' + btn('worlds', 'Play') + common;
    else if (kind === 'pause') html = logo + `<p>${this.esc(w.name)} · ${w.diff}</p>` + btn('play', 'Resume') + btn('quit', 'Save and quit') + common;
    else if (kind === 'worlds') {
      const rows = Game.Save.list().map(r => `<div class="row">${btn('load', `<b>${this.esc(r.name)}</b><small>${this.esc(r.diff)} · day ${+r.day} · ${new Date(r.saved).toLocaleDateString()}</small>`, +r.id)}${btn('del', 'Delete', +r.id)}</div>`).join('');
      html = logo + `<div class="list">${rows || '<p>No worlds yet.</p>'}</div>` + btn('newWorld', 'Create new world') + btn('home', 'Back');
    } else html = logo + `<label>World name<input id="wname" maxlength="24" value="New World"></label><label>Seed (optional)<input id="wseed" maxlength="24" placeholder="random"></label>`
      + btn('cycle', 'Difficulty: ' + this.draft.diff) + btn('keep', 'Keep items on death: On') + btn('cheats', 'Test keys: ' + (this.draft.cheats ? 'On' : 'Off')) + btn('create', 'Create world') + btn('worlds', 'Back');
    this.el.className = kind; this.el.innerHTML = html + '<p id="note" role="status"></p>';
    document.body.classList.add('menu'); const first = this.el.querySelector('button'); if (first) first.focus();
  }
  soundLabel() { return 'Sound: ' + (Game.Sound.on ? 'On' : 'Off'); }
  sound() { Game.Sound.toggle(); this.el.querySelector('[data-a="sound"]').textContent = this.soundLabel(); }
  help() { const h = document.getElementById('help'); h.hidden = !h.hidden; }
  home() { this.state = 'menu'; this.show('main'); }
  worlds() { this.show('worlds'); }
  newWorld() { this.draft = { diff: 'Normal', cheats: false, keep: true }; this.show('create'); }
  cycle(_, b) { const k = Object.keys(Game.DIFFS); this.draft.diff = k[(k.indexOf(this.draft.diff) + 1) % k.length]; b.textContent = 'Difficulty: ' + this.draft.diff; }
  keep(_, b) { this.draft.keep = !this.draft.keep; b.textContent = 'Keep items on death: ' + (this.draft.keep ? 'On' : 'Off'); }
  cheats(_, b) { this.draft.cheats = !this.draft.cheats; b.textContent = 'Test keys: ' + (this.draft.cheats ? 'On' : 'Off'); }
  create() {
    const name = document.getElementById('wname').value.trim() || 'New World', text = document.getElementById('wseed').value.trim();
    const seed = !text ? Math.random() * 1e9 | 0 : /^\d{1,9}$/.test(text) ? +text : [...text].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 7) >>> 0;
    this.enter({ id: Date.now(), name, seed, ...this.draft });
  }
  load(id) { const data = Game.Save.read(id); if (data) this.enter(data); else document.getElementById('note').textContent = 'That world could not be loaded.'; }
  enter(data) {
    this.world = { id: data.id, name: data.name, seed: data.seed, diff: data.diff, cheats: data.cheats, keep: data.keep !== false };
    Game.Save.apply(data, this.G); this.play(); this.save();
  }
  del(id, b) {      // two clicks, so a world is never lost by accident
    if (b.textContent !== 'Really delete?') { b.textContent = 'Really delete?'; return; }
    Game.Save.remove(+id); this.show('worlds');
  }
  save() {
    if (!this.world) return true;
    this.saveT = 10; const ok = Game.Save.write(Game.Save.snapshot(this.world, this.G));
    if (!ok) { const h = document.getElementById('itemname'); h.textContent = 'Could not save: browser storage is full or blocked'; this.G.ui.nameT = 3; }
    return ok;
  }
  quit() {
    if (!this.save()) { document.getElementById('note').textContent = 'Could not save: browser storage is full or blocked.'; if (!this.warned) { this.warned = true; return; } }
    this.world = null; this.warned = false; this.home();
  }
  pause() { this.save(); this.state = 'menu'; this.show('pause'); }
  play() {
    if (this.G.player.dead) return this.respawn();
    this.state = 'play'; this.el.className = 'off'; this.el.innerHTML = ''; document.body.classList.remove('menu');
  }
  respawn() {
    const { player: P, mobs, camera, act } = this.G;
    Object.assign(P, { dead: false, health: P.maxHealth, hunger: P.maxHunger, poison: 0, hurt: 0, invuln: 3, atk: null, eatT: 0 });
    P.respawn(); mobs.list = mobs.list.filter(m => m.tamed || !m.def.hostile); mobs.shots = []; act.hits = [];
    camera.follow(P, 0, true); this.play(); this.save();
  }
  die() {
    const { player: P, ui, engine } = this.G;
    this.state = 'dying'; this.t = 0; ui.toggle(false); engine.input.mouse.left = engine.input.mouse.right = false;
    Object.assign(P, { dead: true, hurt: 0, atk: null, swing: -1, eatT: 0, held: null, state: 'idle', vx: 0 });
    Game.shake(3, .4);
    this.lost = '';
    if (this.world && !this.world.keep) {      // scatter everything where you died
      const { inv, drops } = this.G, stacks = [...inv.slots, ...inv.armor, inv.cursor].filter(Boolean);
      for (const s of stacks) drops.spawn(P.x + P.w / 2, P.y, s.id, s.n);
      inv.slots.fill(null); inv.armor.fill(null); inv.cursor = null; inv.dirty = true;
      if (stacks.length) this.lost = `Your items dropped at x ${Math.floor(P.x / Game.Config.TILE)}. They vanish after 5 minutes of play.`;
    }
    if (Game.parts) Game.parts.spark(P.x + P.w / 2, P.y + P.h / 2, '#ff5a5a', 24);
    document.body.classList.add('menu'); this.save();
  }
  fall(dt) {      // the body keeps falling under gravity while it tips over
    const P = this.G.player; this.t += dt;
    P.px = P.x; P.py = P.y; P.vy = Math.min(P.vy + 900 * dt, 500); P.y += P.vy * dt; P.collide('y');
    if (this.state === 'dying' && this.t > 1.3) { this.state = 'dead'; this.show('dead'); }
  }
  drawPlayer(ctx, cam, alpha) {
    const P = this.G.player;
    if (!P.dead) return P.draw(ctx, cam, alpha);
    const k = Math.min(1, this.t / .7), x = Math.round(P.x + P.w / 2 - cam.rx), y = Math.round(P.y + P.h - cam.ry);
    ctx.save(); ctx.translate(x, y - Math.round(k * 4)); ctx.rotate(-P.facing * k * k * Math.PI / 2); ctx.translate(-x, -y);
    P.draw(ctx, cam, 1); ctx.restore();
  }
};
