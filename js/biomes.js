// Biome configuration. To add a biome: push one object to Game.Biomes (+ optional tree/structure fn).
// Scoring: each biome's score(n) says how strongly it fits at column n.x; the highest score wins and
// scores are softmax-blended for height and atmosphere, so biomes transition smoothly.
(() => {
  const B = Game.B;
  const blob = (o, cx, cy, rx, ry, b) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1.1) o.push([cx + x, cy + y, b]); };
  const trunk = (o, x, h, b) => { for (let i = 1; i <= h; i++) o.push([x, -i, b]); };

  // Trees return [dx, dy, block]; dy = -1 is the first tile above the ground.
  Game.Trees = {
    oak: r => { const h = 4 + (r() * 5 | 0), o = []; blob(o, 0, -h - 2, 3, 2, B.LEAVES); trunk(o, 0, h, B.LOG); return o; },
    pine: r => { const h = 7 + (r() * 5 | 0), o = [];
      for (let k = 0; k <= h - 3; k++) { const w = Math.min(3, (k + 1) >> 1) - (k > 2 && k % 3 === 0 ? 1 : 0); for (let x = -w; x <= w; x++) o.push([x, -h - 1 + k, B.PINELEAF]); }
      trunk(o, 0, h, B.LOG); return o; },
    cactus: r => { const h = 2 + (r() * 3 | 0), o = []; trunk(o, 0, h, B.CACTUS);
      if (r() < .6) { const s = r() < .5 ? -1 : 1, y = 1 + (r() * (h - 1) | 0); o.push([s, -y - 1, B.CACTUS], [s, -y, B.CACTUS]); } return o; },
    jungle: r => { const h = 8 + (r() * 7 | 0), o = []; blob(o, 0, -h - 2, 5, 3, B.JLEAF); blob(o, -3, -h, 3, 2, B.JLEAF);
      for (let i = 0; i < 5; i++) { const dx = -4 + (r() * 9 | 0), len = 1 + (r() * 5 | 0); for (let j = 1; j <= len; j++) o.push([dx, -h + 1 + j, B.VINE]); }
      trunk(o, 0, h, B.LOG); return o; },
    mushroom: r => { const h = 3 + (r() * 5 | 0), o = [], cap = r() < .5 ? B.CAP : B.CAP2, rx = 3 + (r() * 2 | 0);
      trunk(o, 0, h, B.MUSHSTEM);
      [[-h - 1, rx], [-h - 2, rx], [-h - 3, rx - 1], [-h - 4, rx - 2]].forEach(([y, w]) => { for (let x = -w; x <= w; x++) o.push([x, y, cap]); });
      return o; },
    willow: r => { const h = 5 + (r() * 3 | 0), o = []; blob(o, 0, -h - 1, 3, 2, B.SWLEAF);
      for (let x = -3; x <= 3; x++) if (r() < .7) { const len = 2 + (r() * 3 | 0); for (let j = 1; j <= len; j++) o.push([x, -h + 1 + j, B.HANGMOSS]); }
      trunk(o, 0, h, B.LOG); return o; },
    charred: r => { const h = 4 + (r() * 5 | 0), o = []; trunk(o, 0, h, B.DEADLOG);
      for (let i = 0; i < 2; i++) { const y = 2 + (r() * (h - 2) | 0), s = r() < .5 ? -1 : 1; o.push([s, -y, B.DEADLOG], [s, -y - 1, B.DEADLOG]); } return o; },
    thorn: r => { const h = 6 + (r() * 6 | 0), o = []; let x = 0;
      for (let i = 1; i <= h; i++) { o.push([x, -i, B.THORNLOG]); if (r() < .25) { x += r() < .5 ? -1 : 1; o.push([x, -i, B.THORNLOG]); } }
      blob(o, x, -h - 1, 2, 1, B.CORLEAF); return o; }
  };

  // Structures: P.put(dx,dy,block) and P.box(dx0,dy0,dx1,dy1,block); dy=0 is the ground row, dy<0 is above it.
  Game.Structs = {
    cabin: P => { P.box(-5, -6, 5, -1, B.PLANK); P.box(-4, -5, 4, -1, 0); P.box(-6, -7, 6, -7, B.PLANK);
      P.box(-5, -2, -5, -1, 0); P.box(5, -4, 5, -3, 0); P.put(2, -1, B.PLANK); P.put(3, -1, B.PLANK); },
    pyramid: P => { for (let i = 0; i < 9; i++) P.box(-(8 - i), -(i + 1), 8 - i, -(i + 1), B.SANDBRICK);
      P.box(-3, -5, 3, -2, 0); P.box(-8, -2, -3, -1, 0); P.put(0, -1, B.GOLD); P.put(1, -1, B.GOLD); P.put(-1, -1, B.FOSSIL); },
    igloo: P => { for (let dx = -5; dx <= 5; dx++) for (let dy = -5; dy <= -1; dy++) { const d = Math.hypot(dx, dy + .5); if (d <= 5.2) P.put(dx, dy, d >= 3.7 ? B.ICEBRICK : 0); }
      P.box(-5, -2, -4, -1, 0); P.put(0, -1, B.FROSTITE); },
    temple: P => { P.box(-7, -8, 7, -1, B.MOSSBRICK); P.box(-5, -6, 5, -2, 0); P.box(-7, -3, -5, -2, 0);
      P.box(-4, -9, 4, -9, B.MOSSBRICK); P.box(-2, -10, 2, -10, B.MOSSBRICK); P.box(-1, -2, 1, -2, B.JADE); },
    mushhut: P => { P.box(-2, -4, 2, -1, B.MUSHSTEM); P.box(-1, -3, 1, -1, 0); P.box(-2, -2, -2, -1, 0);
      P.box(-5, -5, 5, -5, B.CAP2); P.box(-4, -6, 4, -6, B.CAP2); P.box(-2, -7, 2, -7, B.CAP2); P.put(0, -1, B.GLOWSHROOM); P.put(1, -1, B.GLOWCAP); },
    stilthut: P => { P.put(-4, -1, B.PLANK); P.put(4, -1, B.PLANK); P.box(-6, -2, 6, -2, B.PLANK);
      P.box(-4, -6, 4, -3, B.PLANK); P.box(-3, -5, 3, -3, 0); P.box(-4, -4, -4, -3, 0); P.box(-5, -7, 5, -7, B.PLANK); P.put(2, -3, B.PEAT); },
    ruin: P => { P.box(-5, -7, -4, -1, B.BRICK); P.box(4, -7, 5, -1, B.BRICK); P.box(-5, -8, 5, -8, B.MOSSBRICK);
      P.put(0, -1, B.PEARL); P.put(1, -1, B.PEARL); P.put(-3, -1, B.CORAL); P.put(3, -1, B.CORAL); },
    spire: P => { for (let i = 0; i < 14; i++) { const w = Math.max(0, 3 - (i >> 2)); P.box(-w, -(i + 1), w, -(i + 1), B.OBSBRICK); }
      P.put(0, -3, B.MAGMITE); P.put(0, -4, B.MAGMITE); P.box(4, 0, 7, 1, B.LAVA); },
    obelisk: P => { P.box(-2, -2, 2, -1, B.SHADOWBRICK); P.box(-1, -9, 1, -3, B.SHADOWBRICK); P.put(0, -6, B.SHADOWITE); P.put(0, -10, B.SHADOWITE); P.put(-3, -1, B.CORTHORN); P.put(3, -1, B.CORTHORN); }
  };

  Game.GlobalOres = [
    { b: B.COAL, min: 6, max: 140, s: 5, thr: .79 }, { b: B.IRON, min: 18, max: 150, s: 5, thr: .81 },
    { b: B.GOLD, min: 50, max: 140, s: 4.5, thr: .85 }, { b: B.DIAMOND, min: 62, max: 150, s: 4, thr: .9 }
  ];
  const climate = (t, m) => n => 1 - Math.hypot(n.t - t, n.m - m) / .5;

  Game.Biomes = [
    { id: 'forest', name: 'Forest', score: n => climate(.5, .5)(n) + .2 + 6 * Math.exp(-n.x * n.x / 6400),
      base: -6, amp: 9, scale: 70, surf: B.GRASS, sub: B.DIRT, subD: 6, mid: B.STONE, midD: 0, stone: B.STONE,
      tree: { kind: 'oak', chance: .5 }, plants: [[B.TUFT, .22], [B.FLOWER, .08]], struct: { fn: 'cabin', hw: 7, chance: .5, where: 'land' },
      ores: [{ b: B.COPPER, min: 4, max: 70, s: 5, thr: .77 }],
      sky: ['#2f63b8', '#74addf', '#d6eef0'], hills: ['#8fa9d0', '#5f9a7a', '#3f8040'], sun: '#fffbe0', wall: '#2b2230' },
    { id: 'desert', name: 'Desert', score: climate(.78, .22),
      base: -5, amp: 14, scale: 45, surf: B.SAND, sub: B.SAND, subD: 8, mid: B.SANDSTONE, midD: 22, stone: B.STONE,
      tree: { kind: 'cactus', chance: .35 }, plants: [[B.DEADBUSH, .08]], struct: { fn: 'pyramid', hw: 9, chance: .45, where: 'land' },
      ores: [{ b: B.FOSSIL, min: 3, max: 50, s: 4, thr: .78 }],
      sky: ['#3f7fc8', '#e6b878', '#f6dca0'], hills: ['#d9a96a', '#c78f52', '#b87a40'], sun: '#fff3b0', wall: '#3a2a22' },
    { id: 'snow', name: 'Snow', score: climate(.2, .3),
      base: -10, amp: 12, scale: 60, surf: B.SNOW, sub: B.SNOW, subD: 4, mid: B.DIRT, midD: 5, stone: B.STONE,
      tree: { kind: 'pine', chance: .5 }, plants: [[B.FROSTBUSH, .1]], struct: { fn: 'igloo', hw: 6, chance: .5, where: 'land' },
      ores: [{ b: B.FROSTITE, min: 6, max: 80, s: 5, thr: .8 }, { b: B.ICE, min: 4, max: 90, s: 7, thr: .72 }],
      sky: ['#7a9cc0', '#b8d0e6', '#eef6fb'], hills: ['#c7d9e8', '#a8c2d8', '#8fb0c8'], sun: '#ffffff', wall: '#26303d' },
    { id: 'jungle', name: 'Jungle', score: climate(.8, .78),
      base: -6, amp: 10, scale: 55, surf: B.JGRASS, sub: B.MUD, subD: 10, mid: B.STONE, midD: 0, stone: B.STONE,
      tree: { kind: 'jungle', chance: .6 }, plants: [[B.FERN, .3]], struct: { fn: 'temple', hw: 8, chance: .5, where: 'land' },
      ores: [{ b: B.JADE, min: 5, max: 90, s: 5, thr: .78 }],
      sky: ['#1f7a6a', '#4fb08a', '#a8e0b0'], hills: ['#2f7a5a', '#1f6a3a', '#145a2a'], sun: '#f4ffc8', wall: '#1d2b20' },
    { id: 'mushroom', name: 'Mushroom Forest', score: n => 1 + (n.rare(1, 150) - .86) * 14,
      base: -4, amp: 6, scale: 50, surf: B.MYCELIUM, sub: B.MUD, subD: 7, mid: B.STONE, midD: 0, stone: B.STONE,
      tree: { kind: 'mushroom', chance: .6 }, plants: [[B.GLOWSHROOM, .22]], struct: { fn: 'mushhut', hw: 6, chance: .5, where: 'land' },
      ores: [{ b: B.GLOWCAP, min: 4, max: 90, s: 5, thr: .77 }],
      sky: ['#2a1a5e', '#5a3fa0', '#c08aff'], hills: ['#5a4a9a', '#4a3a8a', '#6a5ac0'], sun: '#e8c0ff', wall: '#241a4a' },
    { id: 'swamp', name: 'Swamp', aquatic: true, score: climate(.35, .8),
      base: -1, amp: 4, scale: 30, surf: B.MOSS, sub: B.MUD, subD: 10, mid: B.STONE, midD: 0, stone: B.STONE,
      tree: { kind: 'willow', chance: .5 }, plants: [[B.REED, .2]], struct: { fn: 'stilthut', hw: 7, chance: .5, where: 'any' },
      ores: [{ b: B.PEAT, min: 2, max: 40, s: 5, thr: .72 }],
      sky: ['#4a5a4a', '#7a8a6a', '#aab890'], hills: ['#5a6a4a', '#4a5a3a', '#3a4a2a'], sun: '#d8e0a0', wall: '#232a22' },
    { id: 'ocean', name: 'Ocean', aquatic: true, score: n => (.36 - n.c) * 9,
      base: 22, amp: 4, scale: 40, surf: B.SAND, sub: B.SAND, subD: 6, mid: B.STONE, midD: 0, stone: B.STONE,
      plants: [[B.SEAGRASS, .35], [B.CORAL, .12]], struct: { fn: 'ruin', hw: 6, chance: .45, where: 'sea' },
      ores: [{ b: B.PEARL, min: 1, max: 30, s: 4, thr: .85 }],
      sky: ['#1f8ad0', '#5ac8e8', '#c8f0f4'], hills: ['#6ab0d8', '#4a98c8', '#3a88b8'], sun: '#fffbe0', wall: '#1b2a3c' },
    { id: 'volcanic', name: 'Volcanic', score: n => 1 + (n.rare(2, 170) - .88) * 14,
      base: -14, amp: 18, scale: 70, ridged: true, surf: B.ASH, sub: B.ASH, subD: 5, mid: B.BASALT, midD: 0, stone: B.BASALT,
      tree: { kind: 'charred', chance: .3 }, plants: [[B.EMBER, .1]], struct: { fn: 'spire', hw: 8, chance: .5, where: 'land' },
      ores: [{ b: B.MAGMITE, min: 3, max: 100, s: 5, thr: .78 }, { b: B.OBSIDIAN, min: 3, max: 100, s: 6, thr: .8 }],
      sky: ['#2a0f10', '#8a2a14', '#e86a20'], hills: ['#4a2a28', '#3a1c1c', '#2a1214'], sun: '#ff6a3a', wall: '#2a1414' },
    { id: 'corrupt', name: 'Corrupted Lands', score: n => 1 + (n.rare(3, 160) - .88) * 14,
      base: -6, amp: 12, scale: 55, ridged: true, surf: B.CGRASS, sub: B.EBON, subD: 4, mid: B.EBON, midD: 0, stone: B.EBON,
      tree: { kind: 'thorn', chance: .5 }, plants: [[B.CORTHORN, .18]], struct: { fn: 'obelisk', hw: 5, chance: .5, where: 'land' },
      ores: [{ b: B.SHADOWITE, min: 4, max: 100, s: 5, thr: .78 }],
      sky: ['#120a24', '#34205a', '#6a3a9a'], hills: ['#3a2a5a', '#2c1f48', '#1f1436'], sun: '#a07ad8', wall: '#1d1028' }
  ];
})();
