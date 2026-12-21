// Chunk manager: streams chunks around the player, unloads distant ones, and remembers player edits.
// Generation lives in WorldGen; this class only stores, queries and draws chunks.
Game.World = class {
  constructor(seed) {
    this.seed = seed; this.gen = new Game.WorldGen(seed);
    this.h = Game.Config.WORLD_H; this.chunks = new Map(); this.edits = new Map();
  }
  load(cx) {
    if (this.chunks.has(cx)) return;
    const ch = this.gen.generateChunk(cx), e = this.edits.get(cx);
    if (e) for (const [i, b] of e) ch.tiles[i] = b;         // re-apply saved modifications
    this.chunks.set(cx, ch);
  }
  preload(px) {
    const C = Game.Config, cc = Math.floor(px / (C.CHUNK_W * C.TILE));
    for (let cx = cc - C.LOAD_R; cx <= cc + C.LOAD_R; cx++) this.load(cx);
  }
  update(px) {
    const C = Game.Config, cc = Math.floor(px / (C.CHUNK_W * C.TILE)); let n = 0;
    for (let r = 0; r <= C.LOAD_R && n < C.GEN_PER_FRAME; r++)
      for (const cx of r ? [cc - r, cc + r] : [cc]) if (!this.chunks.has(cx)) { this.load(cx); if (++n >= C.GEN_PER_FRAME) break; }
    for (const cx of this.chunks.keys()) if (Math.abs(cx - cc) > C.UNLOAD_R) this.chunks.delete(cx);
  }
  tileAt(tx, ty) {
    if (ty < 0) return 0; if (ty >= this.h) return Game.B.BASALT;
    const CW = Game.Config.CHUNK_W, ch = this.chunks.get(Math.floor(tx / CW));
    return ch ? ch.tiles[ty * CW + (tx - ch.cx * CW)] : Game.B.STONE;   // unloaded = solid, never fall out
  }
  isSolid(tx, ty) { return Game.Blocks.solid[this.tileAt(tx, ty)] === 1; }
  setTile(tx, ty, id) {     // modification API (kept when the chunk unloads)
    if (ty < 0 || ty >= this.h) return;
    const CW = Game.Config.CHUNK_W, cx = Math.floor(tx / CW), i = ty * CW + (tx - cx * CW);
    let e = this.edits.get(cx); if (!e) this.edits.set(cx, e = new Map()); e.set(i, id);
    const ch = this.chunks.get(cx); if (ch) ch.tiles[i] = id;
    if (!Game.Blocks.solid[id]) for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0]]) {      // torches fall when their support goes
      const x = tx + dx, y = ty + dy;
      if (this.tileAt(x, y) === Game.B.TORCH && !this.torchHolds(x, y)) { this.setTile(x, y, 0); if (this.onTorchPop) this.onTorchPop(x, y); }
    }
  }
  hasWall(tx, ty) {         // cave back-wall behind this tile
    const CW = Game.Config.CHUNK_W, ch = this.chunks.get(Math.floor(tx / CW));
    return !!ch && ty >= ch.heights[tx - ch.cx * CW] + 2;
  }
  torchHolds(tx, ty) { return this.hasWall(tx, ty) || this.isSolid(tx, ty + 1) || this.isSolid(tx - 1, ty) || this.isSolid(tx + 1, ty); }
  serialize() { return { seed: this.seed, edits: [...this.edits].map(([cx, m]) => [cx, [...m]]) }; }
  spawnPoint(tx, pw, ph) {
    const T = Game.Config.TILE; this.preload(tx * T);
    for (let y = 0; y < this.h; y++) if (this.tileAt(tx, y) !== 0) return { x: tx * T + (T - pw) / 2, y: y * T - ph - 1 };
    return { x: tx * T, y: 0 };
  }
  draw(ctx, cam) {
    const C = Game.Config, T = C.TILE, CW = C.CHUNK_W, tex = Game.Blocks.list, solid = Game.Blocks.solid;
    const tx0 = Math.floor(cam.rx / T), tx1 = Math.floor((cam.rx + cam.w) / T);
    const ty0 = Math.max(0, Math.floor(cam.ry / T)), ty1 = Math.min(this.h - 1, Math.floor((cam.ry + cam.h) / T));
    let last = '';
    for (let cx = Math.floor(tx0 / CW); cx <= Math.floor(tx1 / CW); cx++) {
      const ch = this.chunks.get(cx); if (!ch) continue; const bx = cx * CW;
      for (let ty = ty0; ty <= ty1; ty++) for (let lx = Math.max(0, tx0 - bx); lx <= Math.min(CW - 1, tx1 - bx); lx++) {
        const id = ch.tiles[ty * CW + lx], sx = (bx + lx) * T - cam.rx, sy = ty * T - cam.ry;
        if (!solid[id] && ty >= ch.heights[lx] + 2) {            // cave back-wall
          const w = ty >= C.UNDERWORLD ? '#3a1210' : Game.Biomes[ch.biomes[lx]].wall;
          if (w !== last) { ctx.fillStyle = w; last = w; } ctx.fillRect(sx, sy, T, T);
        }
        if (id) ctx.drawImage(tex[id].tex[((Math.imul(bx + lx, 73856093) ^ Math.imul(ty, 19349663)) >>> 0) & 3], sx, sy);
        if (id === Game.B.TORCH) {             // dancing flame tip
          const k = Math.floor(performance.now() / 110 + (bx + lx) * 7 + ty * 3) % 3;
          ctx.fillStyle = '#ffd166'; ctx.fillRect(sx + 6 + k, sy + 2 + (k & 1), 2, 2);
        }
      }
    }
  }
};
