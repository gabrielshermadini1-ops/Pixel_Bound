Game.Util = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
  rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  hash(i, s) {
    let h = Math.imul((i ^ s) | 0, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 13;
    return (h >>> 0) / 4294967295;
  },
  hash2(x, y, s) { return Game.Util.hash((Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0, s); },
  noise2(seed) { // smooth 2D value noise in [0,1]
    const H = Game.Util.hash2;
    return (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const a = H(ix, iy, seed), b = H(ix + 1, iy, seed), c = H(ix, iy + 1, seed), d = H(ix + 1, iy + 1, seed);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  },
  rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16)); },
  noise(seed) { // smooth 1D value noise in [0,1]
    const H = Game.Util.hash;
    return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
      const a = H(i, seed), b = H(i + 1, seed); return a + (b - a) * u; };
  }
};
