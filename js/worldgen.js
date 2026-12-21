// Pure, seeded terrain generation. No rendering, no state: generateChunk(cx) always returns the same
// result for the same seed, and every feature that can cross a chunk border (trees, structures, biomes,
// caves, ores) is a pure function of world coordinates, so borders always line up.
Game.WorldGen = class {
  constructor(seed) {
    const U = Game.Util, s = this.seed = seed >>> 0;
    this.biomes = Game.Biomes;
    this.nT = U.noise(s + 1); this.nM = U.noise(s + 2); this.nC = U.noise(s + 3);
    this.nH = this.biomes.map((_, i) => U.noise(s + 20 + i)); this.rare = {};
    this.c1 = U.noise2(s + 40); this.c2 = U.noise2(s + 41); this.big = U.noise2(s + 42); this.uw = U.noise2(s + 43);
    this.rv = U.noise(s + 44); this.rv2 = U.noise(s + 45);
    this.oreNoise = new Map();
    [...Game.GlobalOres, ...this.biomes.flatMap(b => b.ores || [])].forEach((o, i) => this.oreNoise.set(o, U.noise2(s + 300 + i * 7)));
  }
  rareNoise(k) { return this.rare[k] || (this.rare[k] = Game.Util.noise(this.seed + 100 + k)); }
  analyze(x) {
    const n = { x, t: this.nT(x / 260), m: this.nM(x / 260 + 100), c: this.nC(x / 420 + 50), rare: (k, sc) => this.rareNoise(k)(x / sc + k * 37) };
    const sc = this.biomes.map(b => b.score(n)), max = Math.max(...sc);
    let sum = 0; const w = sc.map(v => { const e = Math.exp(5 * (v - max)); sum += e; return e; });
    let bi = 0, bv = -1e9;
    sc.forEach((v, i) => { w[i] /= sum; const j = v + (Game.Util.hash(x, this.seed + 200 + i) - .5) * .35; if (j > bv) { bv = j; bi = i; } });
    return { w, b: bi };       // blend weights + dominant (edge-dithered) biome
  }
  dominant(x) { return this.analyze(x).b; }
  weights(x) { return this.analyze(x).w; }
  shape(i, x) {
    const c = this.biomes[i], n = .75 * this.nH[i](x / c.scale) + .25 * this.nH[i](x / (c.scale / 3) + 91);
    return c.ridged ? (1 - Math.abs(2 * n - 1)) * 2 - 1 : (n - .5) * 2;
  }
  column(x) {
    const { w, b } = this.analyze(x); let off = 0;
    this.biomes.forEach((c, i) => { if (w[i] > 1e-4) off += w[i] * (c.base + c.amp * this.shape(i, x)); });
    return { h: Game.Util.clamp(Math.floor(Game.Config.SEA + off), 12, Game.Config.WORLD_H - 50), b, w };
  }
  height(x) { return this.column(x).h; }
  nextBiomeX(tx) {   // helper for fast travel: first stable different biome to the east
    const cur = this.dominant(tx);
    for (let x = tx + 1; x < tx + 5000; x++) {
      const b = this.dominant(x); if (b === cur) continue;
      let ok = true; for (let k = 1; k <= 25; k++) if (this.dominant(x + k) !== b) { ok = false; break; }
      if (ok) return x + 12;
    }
    return tx + 300;
  }
  cave(x, y, d) {
    const th = .034 + Math.min(.03, d / 900);
    if (d > 5 && Math.abs(this.c1(x / 26, y / 15) - .5) < th) return true;
    if (d > 18 && Math.abs(this.c2(x / 20, y / 12 + 50) - .5) < th * .9) return true;
    if (d > 30 && this.big(x / 34, y / 22) > .7) return true;
    return d < 40 && Math.abs(this.rv(x / 13) - .5) < .012 && d < 14 + this.rv2(x / 20) * 40;   // ravines
  }
  fill(t, lx, x, c, W, H) {
    const C = Game.Config, B = Game.B, SEA = C.SEA, UW = C.UNDERWORLD, cfg = this.biomes[c.b], h = c.h;
    const beach = h >= SEA - 2 && cfg.id !== 'swamp';
    const surf = beach ? B.SAND : cfg.surf, sub = beach ? B.SAND : cfg.sub, subD = beach ? 4 : cfg.subD;
    const ores = Game.GlobalOres.concat(cfg.ores || []);
    for (let y = 0; y < H; y++) {
      let b = 0;
      if (y < h) { if (y >= SEA) b = B.WATER; }
      else if (y >= H - 3) b = B.BASALT;
      else if (y >= UW) {
        b = this.uw(x / 7, y / 7) > .5 ? B.ASH : B.BASALT;
        if (this.big(x / 30 + 9, y / 14) > .62) b = y >= C.LAVA_Y ? B.LAVA : 0;
      } else {
        const d = y - h;
        b = d === 0 ? surf : d <= subD ? sub : d <= subD + cfg.midD ? cfg.mid : cfg.stone;
        if (d >= 4 && this.cave(x, y, d)) b = 0;
        else if (d > subD) for (const o of ores) if (d >= o.min && d <= o.max && this.oreNoise.get(o)(x / o.s, y / o.s) > o.thr) { b = o.b; break; }
      }
      t[y * W + lx] = b;
    }
  }
  generateChunk(cx) {
    const C = Game.Config, B = Game.B, U = Game.Util, W = C.CHUNK_W, H = C.WORLD_H, SEA = C.SEA, x0 = cx * W;
    const t = new Uint8Array(W * H), hs = new Int16Array(W), bs = new Uint8Array(W), cache = new Map(), soft = Game.Blocks.soft;
    const col = x => { let c = cache.get(x); if (!c) cache.set(x, c = this.column(x)); return c; };
    const set = (x, y, b, force) => {
      const lx = x - x0; if (lx < 0 || lx >= W || y < 0 || y >= H) return;
      const i = y * W + lx, cur = t[i];
      if (force) t[i] = (b === 0 && y >= SEA) ? B.WATER : b; else if (cur === 0 || cur === B.WATER || soft[cur]) t[i] = b;
    };
    for (let lx = 0; lx < W; lx++) { const c = col(x0 + lx); hs[lx] = c.h; bs[lx] = c.b; this.fill(t, lx, x0 + lx, c, W, H); }

    // trees + plants (margin so canopies from neighbouring columns/chunks overlap this chunk)
    for (let x = x0 - 8; x < x0 + W + 8; x++) {
      const c = col(x), cfg = this.biomes[c.b];
      if (c.h >= SEA - 2 && !cfg.aquatic) continue;
      if (cfg.tree) {
        const cell = Math.floor(x / 6), r = U.rng(Math.imul(cell, 2654435761) ^ (this.seed + 300)), tx = cell * 6 + 1 + (r() * 4 | 0);
        if (tx === x && r() < cfg.tree.chance) { for (const [dx, dy, b] of Game.Trees[cfg.tree.kind](r)) set(x + dx, c.h + dy, b); continue; }
      }
      if (x >= x0 && x < x0 + W && cfg.plants) {
        const p = U.hash(x, this.seed + 400); let a = 0;
        for (const [b, pr] of cfg.plants) { a += pr; if (p < a) { set(x, c.h - 1, b); break; } }
      }
    }
    // structures: one candidate per 40-column cell, flattened ground, deterministic
    const CELL = 40;
    for (let cell = Math.floor((x0 - 16) / CELL); cell <= Math.floor((x0 + W + 16) / CELL); cell++) {
      const r = U.rng(Math.imul(cell, 40503) ^ (this.seed + 500)), sx = cell * CELL + 6 + (r() * 28 | 0);
      const c = col(sx), cfg = this.biomes[c.b], S = cfg.struct;
      if (!S || r() >= S.chance || sx + S.hw < x0 || sx - S.hw >= x0 + W) continue;
      let lo = 1e9, hi = -1e9;
      for (let d = -S.hw; d <= S.hw; d++) { const h = col(sx + d).h; lo = Math.min(lo, h); hi = Math.max(hi, h); }
      if (hi - lo > 6 || (S.where === 'land' && hi >= SEA - 2) || (S.where === 'sea' && lo < SEA + 3)) continue;
      const g = Math.round((lo + hi) / 2);
      for (let d = -S.hw; d <= S.hw; d++) {
        const x = sx + d, h = col(x).h;
        for (let y = g - 16; y < g; y++) set(x, y, 0, true);
        set(x, g, cfg.surf, true); for (let y = g + 1; y < h; y++) set(x, y, cfg.sub, true);
      }
      Game.Structs[S.fn]({
        put: (dx, dy, b) => set(sx + dx, g + dy, b, true),
        box: (a, b, c2, d, id) => { for (let y = Math.min(b, d); y <= Math.max(b, d); y++) for (let x = Math.min(a, c2); x <= Math.max(a, c2); x++) set(sx + x, g + y, id, true); }
      });
    }
    return { cx, tiles: t, heights: hs, biomes: bs };
  }
};
