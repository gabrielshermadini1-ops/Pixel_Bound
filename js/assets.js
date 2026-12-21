// Parallax cloud sprites (block art lives in blocks.js).
Game.Assets = (() => {
  const U = Game.Util;
  function cloud(w, seed) {
    const r = U.rng(seed), h = 14, c = U.canvas(w, h), g = c.getContext('2d');
    const px = (col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
    px('#fff', 3, h - 6, w - 6, 6); px('#fff', 1, h - 4, w - 2, 4);
    for (let x = 3; x < w - 12;) { const bw = 8 + (r() * 8 | 0), bh = 4 + (r() * 6 | 0); px('#fff', x, h - 5 - bh, bw, bh + 1); x += bw - 2; }
    g.globalCompositeOperation = 'source-atop'; px('#d4e6f5', 0, h - 3, w, 3);
    return c;
  }
  return { clouds: [cloud(48, 1), cloud(72, 2), cloud(36, 3)] };
})();
