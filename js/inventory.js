// 30 slots: 0-9 are the hotbar. `cursor` is the stack currently held by the mouse in the inventory UI.
Game.Inventory = class {
  constructor() { this.slots = Array(30).fill(null); this.sel = 0; this.cursor = null; this.dirty = true; this.armor = [null, null, null, null]; }
  wearing(slot) { const s = this.armor[slot]; return s ? Game.Items.byId[s.id].armor : null; }
  defense() { return [0, 1, 2, 3].reduce((a, i) => a + (this.wearing(i)?.def || 0), 0); }
  stackOf(id) { return Game.Items.byId[id].stack; }
  canAdd(id) { const st = this.stackOf(id); return this.slots.some(s => !s || (s.id === id && s.n < st)); }
  add(id, n = 1) {
    const st = this.stackOf(id);
    for (const s of this.slots) if (n > 0 && s && s.id === id && s.n < st) { const m = Math.min(st - s.n, n); s.n += m; n -= m; }
    for (let i = 0; i < this.slots.length && n > 0; i++) if (!this.slots[i]) { const m = Math.min(st, n); this.slots[i] = { id, n: m }; n -= m; }
    this.dirty = true; return n;     // leftover that did not fit
  }
  count(id) { return this.slots.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0); }
  remove(id, n) {
    for (let i = this.slots.length - 1; i >= 0 && n > 0; i--) { const s = this.slots[i];
      if (s && s.id === id) { const m = Math.min(s.n, n); s.n -= m; n -= m; if (s.n <= 0) this.slots[i] = null; } }
    this.dirty = true;
  }
  selected() { const s = this.slots[this.sel]; return s ? Game.Items.byId[s.id] : null; }
  tool() { const it = this.selected(); return it && it.tool ? it.tool : { power: 0, speed: 1 }; }
  select(i) { this.sel = (i + 10) % 10; this.dirty = true; }
};
