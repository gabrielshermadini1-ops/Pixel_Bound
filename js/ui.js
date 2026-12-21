// DOM hotbar, inventory grid and crafting list.
Game.UI = class {
  constructor(inv, world, player) {
    this.inv = inv; this.world = world; this.player = player; this.drops = null; this.open = false;
    this.prevSlots = inv.slots.map(s => s && { id: s.id, n: s.n }); this.near = ''; this.scanT = 0; this.nameT = 0; this.mx = 0; this.my = 0;
    const $ = id => document.getElementById(id);
    this.hotbar = $('hotbar'); this.panel = $('panel'); this.grid = $('grid'); this.recipes = $('recipes'); this.cursorEl = $('cursoritem'); this.nameEl = $('itemname');
    const slotClick = e => { const s = e.target.closest('.slot'); if (!s) return; const i = +s.dataset.i;
      if (this.open) this.slotClick(i); else { inv.select(i); this.flashName(); } };
    this.hotbar.addEventListener('click', slotClick); this.grid.addEventListener('click', slotClick);
    this.armorEl = $('armor');
    this.armorEl.addEventListener('click', e => {
      const s = e.target.closest('.slot'); if (!s) return; const i = +s.dataset.i, c = inv.cursor;
      if (c && Game.Items.byId[c.id].armor?.slot !== i) return;
      inv.cursor = inv.armor[i]; inv.armor[i] = c; inv.dirty = true;
    });
    this.recipes.addEventListener('click', e => { const r = e.target.closest('.rec'); if (r) this.craft(+r.dataset.i); });
    addEventListener('mousemove', e => { this.mx = e.clientX; this.my = e.clientY; this.moveCursor(); });
  }
  img(id) { const it = Game.Items.byId[id]; return it.url || (it.url = it.icon.toDataURL()); }
  moveCursor() { this.cursorEl.style.transform = `translate(${this.mx + 6}px,${this.my + 6}px)`; }
  flashName() { const it = this.inv.selected(); this.nameEl.textContent = it ? it.name : ''; this.nameT = 1.6; }
  toggle(on = !this.open) {
    this.open = on; this.panel.classList.toggle('open', on);
    if (!on && this.inv.cursor) { const c = this.inv.cursor; this.inv.cursor = null; const left = this.inv.add(c.id, c.n);
      if (left && this.drops) this.drops.spawn(this.player.x, this.player.y, c.id, left); }
    this.inv.dirty = true;
  }
  handleInput(input) {
    const inv = this.inv, m = input.mouse;
    if (input.wasPressed('KeyE')) this.toggle();
    if (input.wasPressed('Escape')) this.toggle(false);
    for (let i = 0; i < 10; i++) if (input.wasPressed('Digit' + ((i + 1) % 10))) { inv.select(i); this.flashName(); }
    if (m.wheel) { inv.select(inv.sel + Math.sign(m.wheel)); m.wheel = 0; this.flashName(); }
  }
  slotClick(i) {
    const inv = this.inv, s = inv.slots[i], c = inv.cursor;
    if (!c) { if (s) { inv.cursor = s; inv.slots[i] = null; } }
    else if (!s) { inv.slots[i] = c; inv.cursor = null; }
    else if (s.id === c.id && s.n < inv.stackOf(s.id)) { const m = Math.min(inv.stackOf(s.id) - s.n, c.n); s.n += m; c.n -= m; if (c.n <= 0) inv.cursor = null; }
    else { inv.slots[i] = c; inv.cursor = s; }
    inv.dirty = true;
  }
  craft(i) {
    const r = Game.Recipes[i], inv = this.inv;
    if (!this.canCraft(r)) return;
    r.in.forEach(([id, n]) => inv.remove(id, n));
    const left = inv.add(r.out, r.n); if (left && this.drops) this.drops.spawn(this.player.x, this.player.y, r.out, left);
  }
  canCraft(r) { return r.in.every(([id, n]) => this.inv.count(id) >= n) && (!r.station || this.near.includes(',' + r.station + ',')); }
  scan() {
    const T = Game.Config.TILE, P = this.player, B = Game.B, cx = Math.floor((P.x + P.w / 2) / T), cy = Math.floor((P.y + P.h / 2) / T), found = new Set();
    for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) { const id = this.world.tileAt(cx + dx, cy + dy); if (id === B.WORKBENCH || id === B.FURNACE) found.add(id); }
    const s = ',' + [...found].join(',') + ','; if (s !== this.near) { this.near = s; this.inv.dirty = true; }
  }
  slot(i, key) {
    const s = this.inv.slots[i], it = s && Game.Items.byId[s.id];
    const pv = this.prevSlots[i], pop = s && (!pv || pv.id !== s.id || s.n > pv.n);
    return `<div class="slot${i === this.inv.sel ? ' sel' : ''}${pop ? ' pop' : ''}" data-i="${i}"${it ? ` title="${it.name}${it.hunger ? ' · +' + it.hunger + ' food' : ''}"` : ''}>${key && i < 10 ? `<span class="k">${(i + 1) % 10}</span>` : ''}${s ? `<img src="${this.img(s.id)}">${s.n > 1 ? `<span class="n">${s.n}</span>` : ''}` : ''}</div>`;
  }
  render() {
    const inv = this.inv, Items = Game.Items.byId; inv.dirty = false;
    this.hotbar.innerHTML = Array.from({ length: 10 }, (_, i) => this.slot(i, true)).join('');
    const c = inv.cursor; this.cursorEl.style.display = c ? 'block' : 'none';
    if (c) { this.cursorEl.innerHTML = `<img src="${this.img(c.id)}">${c.n > 1 ? `<span class="n">${c.n}</span>` : ''}`; this.moveCursor(); }
    if (!this.open) { this.prevSlots = inv.slots.map(s => s && { id: s.id, n: s.n }); return; }
    this.grid.innerHTML = Array.from({ length: 30 }, (_, i) => this.slot(i, true)).join('');
    this.armorEl.innerHTML = ['Helmet', 'Chest', 'Legs', 'Boots'].map((n, i) => { const s = inv.armor[i];
      return `<div class="slot" data-i="${i}" title="${s ? Items[s.id].name : n}">${s ? `<img src="${this.img(s.id)}">` : `<small>${n}</small>`}</div>`; }).join('') + `<small>Blocks ${Math.round(inv.defense() * 100)}%</small>`;
    this.recipes.innerHTML = Game.Recipes.map((r, i) => {
      const ok = this.canCraft(r), st = r.station && !this.near.includes(',' + r.station + ',');
      const ing = r.in.map(([id, n]) => { const have = inv.count(id); return `<span class="${have < n ? 'miss' : ''}">${Items[id].name} ${have}/${n}</span>`; }).join(' · ');
      return `<div class="rec ${ok ? 'can' : 'no'}" data-i="${i}"><img src="${this.img(r.out)}"><div><b>${Items[r.out].name}${r.n > 1 ? ' ×' + r.n : ''}</b><small>${ing}</small>${r.station ? `<small class="${st ? 'miss' : ''}">Needs ${Items[r.station].name} nearby</small>` : ''}</div></div>`;
    }).join('');
    this.prevSlots = inv.slots.map(s => s && { id: s.id, n: s.n });
  }
  update(dt) {
    this.scanT -= dt; if (this.scanT <= 0) { this.scanT = .25; this.scan(); }
    if (this.inv.dirty) this.render();
    this.nameT -= dt; this.nameEl.style.opacity = this.nameT > 0 ? Math.min(1, this.nameT) : 0;
  }
};
