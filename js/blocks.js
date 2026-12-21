// Block registry + procedural pixel textures. Add a block = add one line to `defs`.
Game.Blocks = (() => {
  const U = Game.Util, T = Game.Config.TILE;
  const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const DIRT = ['#7a4a2b', '#69401f', '#8c5a35', '#58331c'], MUD = ['#5a3f2c', '#4a3223', '#6b4c36', '#3b281c'];
  const defs = [
    ['AIR', 'air'],
    ['STONE', 'solid', ['#7b8490', '#6a727d', '#8e959f', '#575e69']],
    ['DIRT', 'solid', DIRT],
    ['GRASS', 'solid', DIRT, { top: ['#4f9a38', '#7ccf4f', '#3a7a2c'] }],
    ['SAND', 'solid', ['#e3c779', '#d4b45f', '#efd68f', '#c9a44e']],
    ['SANDSTONE', 'solid', ['#c9a35a', '#b98f48', '#d8b46c', '#a67c3a']],
    ['SNOW', 'solid', ['#eef6fb', '#dbe9f3', '#ffffff', '#c5d9e8']],
    ['ICE', 'solid', ['#9fd4ee', '#8cc5e3', '#b7e3f6', '#74b2d6']],
    ['JGRASS', 'solid', MUD, { top: ['#2f9a3a', '#58cc4a', '#1f7a30'] }],
    ['MUD', 'solid', MUD],
    ['MYCELIUM', 'solid', ['#4b3f66', '#3d3257', '#5a4d78', '#2e2545'], { top: ['#3f6fd0', '#7fb0ff', '#2a4a9a'] }],
    ['MOSS', 'solid', ['#4a4a2c', '#3c3c22', '#5a5a36', '#2e2e1a'], { top: ['#6b8a3a', '#93ad4a', '#4a6a2a'] }],
    ['ASH', 'solid', ['#3b3a40', '#2e2d33', '#4a4950', '#232228']],
    ['BASALT', 'solid', ['#2b2a33', '#201f27', '#38373f', '#17161c']],
    ['CGRASS', 'solid', ['#4b3a63', '#3d2f54', '#5a4776', '#2e2342'], { top: ['#7a3fb0', '#a05fe0', '#5a2a8a'] }],
    ['EBON', 'solid', ['#463a6b', '#3a2f5a', '#554780', '#2c2347']],
    ['OBSIDIAN', 'solid', ['#1c1230', '#12091f', '#2b1c47', '#0b0614']],
    ['BRICK', 'brick', ['#8a8f98', '#757a83', '#9aa0a8', '#5f646c']],
    ['PLANK', 'brick', ['#9a6a3a', '#865a2e', '#ad7a46', '#5e3e1e'], { plank: 1 }],
    ['SANDBRICK', 'brick', ['#d4b06a', '#c29c58', '#e2c27e', '#a8843f']],
    ['ICEBRICK', 'brick', ['#b4e0f2', '#9fd0e8', '#cdeefa', '#7fb8d4']],
    ['MOSSBRICK', 'brick', ['#5f7a4a', '#4f6a3c', '#6f8a58', '#3b5230']],
    ['OBSBRICK', 'brick', ['#2a1f3d', '#1f1630', '#3a2c52', '#150f22']],
    ['SHADOWBRICK', 'brick', ['#3c2a5c', '#2d1f48', '#4e3a78', '#1f1436']],
    ['COAL', 'ore', 0, { host: 'STONE', ore: ['#25252a', '#55555c'] }],
    ['IRON', 'ore', 0, { host: 'STONE', ore: ['#c9a08a', '#ecc8b4'] }],
    ['GOLD', 'ore', 0, { host: 'STONE', ore: ['#f2c94c', '#fff0a0'] }],
    ['DIAMOND', 'ore', 0, { host: 'STONE', ore: ['#5fe0ff', '#e0fbff'] }],
    ['COPPER', 'ore', 0, { host: 'STONE', ore: ['#d97b3a', '#ffd0a0'] }],
    ['FOSSIL', 'ore', 0, { host: 'SANDSTONE', ore: ['#f0e6c8', '#ffffff'] }],
    ['FROSTITE', 'ore', 0, { host: 'ICE', ore: ['#4f8fff', '#cde6ff'] }],
    ['JADE', 'ore', 0, { host: 'MUD', ore: ['#2fd885', '#b8ffd8'] }],
    ['GLOWCAP', 'ore', 0, { host: 'STONE', ore: ['#c85bff', '#f6d0ff'] }],
    ['PEAT', 'ore', 0, { host: 'MUD', ore: ['#2a1d12', '#5a4128'] }],
    ['PEARL', 'ore', 0, { host: 'SAND', ore: ['#f4f0ff', '#ffffff'] }],
    ['MAGMITE', 'ore', 0, { host: 'BASALT', ore: ['#ff6a1f', '#ffd27a'] }],
    ['SHADOWITE', 'ore', 0, { host: 'EBON', ore: ['#9b4dff', '#e6c0ff'] }],
    ['WATER', 'liquid', ['rgba(50,120,210,0.55)', 'rgba(150,205,255,0.5)']],
    ['LAVA', 'liquid', ['rgba(255,100,20,0.95)', 'rgba(255,220,120,0.9)']],
    ['LOG', 'log', ['#6b4423', '#4a2e17', '#8a5a30']],
    ['LEAVES', 'leaf', ['#4a9640', '#69b84c', '#337a34']],
    ['PINELEAF', 'leaf', ['#2f7a4a', '#4a9a62', '#e8f4ff']],
    ['JLEAF', 'leaf', ['#2faa3c', '#58d04a', '#1b7a2c']],
    ['SWLEAF', 'leaf', ['#4f6a2a', '#6b8a3a', '#3b5220']],
    ['CORLEAF', 'leaf', ['#6a2fa0', '#8d4ed0', '#44207a']],
    ['CACTUS', 'cactus', ['#3f8f4a', '#2c6a38', '#8fd08a']],
    ['VINE', 'vine', ['#2f7a2c', '#58b84a']],
    ['HANGMOSS', 'vine', ['#6b8a3a', '#93ad4a']],
    ['MUSHSTEM', 'stem', ['#e8dcc8', '#cdbfa6', '#ffffff']],
    ['CAP', 'cap', ['#4a5cff', '#8f9bff', '#c8d0ff']],
    ['CAP2', 'cap', ['#d94a6b', '#ff7a96', '#ffd0da']],
    ['REED', 'reed', ['#6b8a3a', '#7a4a2b']],
    ['DEADLOG', 'log', ['#3a2a2a', '#241818', '#52403c']],
    ['THORNLOG', 'log', ['#2a1c40', '#1c1230', '#4a3470']],
    ['TUFT', 'plant', ['#4f9a38', '#7ccf4f'], { shape: 'tuft' }],
    ['FLOWER', 'plant', ['#3a7a2c', '#ff6f91', '#ffe27a'], { shape: 'flower' }],
    ['DEADBUSH', 'plant', ['#a8843f', '#c9a44e'], { shape: 'bush' }],
    ['FROSTBUSH', 'plant', ['#cfe2f0', '#ffffff'], { shape: 'bush' }],
    ['FERN', 'plant', ['#1f7a30', '#58cc4a'], { shape: 'tuft' }],
    ['GLOWSHROOM', 'plant', ['#5a6cff', '#c8d0ff'], { shape: 'shroom' }],
    ['SEAGRASS', 'plant', ['#2f9a5a'], { shape: 'grass' }],
    ['CORAL', 'plant', ['#ff6f91', '#ffb0c0'], { shape: 'coral' }],
    ['EMBER', 'plant', ['#ff6a1f', '#ffd27a'], { shape: 'spike' }],
    ['CORTHORN', 'plant', ['#7a3fb0', '#c08aff'], { shape: 'spike' }],
    ['GLASS', 'glass'], ['WORKBENCH', 'bench'], ['FURNACE', 'furnace'], ['TORCH', 'torch', ['#8a5a30', '#ff9a2a', '#ffe27a']]
  ];
  const B = {}, list = defs.map((d, i) => (B[d[0]] = i, { id: i, name: d[0], kind: d[1], pal: d[2] || [], o: d[3] || {} }));
  const SOLID = ['solid', 'brick', 'ore', 'cap', 'glass'], SOFT = ['leaf', 'vine'];

  function plant(g, s, p, r) {
    const R = n => r() * n | 0;
    if (s === 'tuft') for (const x of [3, 7, 11]) { const h = 4 + R(5); px(g, p[0], x, T - h, 1, h); px(g, p[1], x, T - h, 1, 1); }
    else if (s === 'flower') { px(g, p[0], 8, 9, 1, 7); px(g, p[1], 6, 6, 5, 3); px(g, p[1], 7, 5, 3, 5); px(g, p[2], 8, 7); }
    else if (s === 'coral') { px(g, p[0], 7, 6, 3, 10); px(g, p[0], 4, 9, 3, 2); px(g, p[0], 10, 5, 3, 2); px(g, p[1], 7, 6, 3, 1); px(g, p[1], 4, 9, 3, 1); px(g, p[1], 10, 5, 3, 1); }
    else if (s === 'shroom') { px(g, '#e8dcc8', 7, 10, 2, 6); px(g, p[0], 5, 6, 6, 4); px(g, p[1], 6, 6, 2, 1); }
    else if (s === 'grass') for (const x of [3, 7, 11]) { const h = 8 + R(5); px(g, p[0], x + R(2), T - h, 2, h); }
    else if (s === 'spike') for (const x of [4, 8, 12]) { const h = 4 + R(6); px(g, p[0], x - 1, T - h, 2, h); px(g, p[1], x - 1, T - h, 2, 1); }
    else if (s === 'bush') { px(g, p[0], 3, 10, 10, 6); px(g, p[1], 5, 8, 6, 3); }
  }
  function build(b, v) {
    const c = U.canvas(T, T), g = c.getContext('2d'), r = U.rng(b.id * 131 + v * 17 + 3), p = b.pal, o = b.o, R = n => r() * n | 0;
    switch (b.kind) {
      case 'solid':
        px(g, p[0], 0, 0, T, T); for (let i = 0; i < 16; i++) px(g, p[1 + R(3)], R(T), R(T), r() < .3 ? 2 : 1, 1);
        if (o.top) for (let x = 0; x < T; x++) { const d = 3 + R(3); px(g, o.top[0], x, 0, 1, d); px(g, o.top[2], x, d - 1, 1, 1); px(g, o.top[1], x, 0, 1, r() < .4 ? 2 : 1); }
        break;
      case 'brick':
        px(g, p[0], 0, 0, T, T);
        for (let row = 0; row < 4; row++) { const y = row * 4; px(g, p[3], 0, y + 3, T, 1); for (let x = (row & 1) * (o.plank ? 8 : 4); x < T; x += o.plank ? 16 : 8) px(g, p[3], x, y, 1, 3); }
        for (let i = 0; i < 6; i++) px(g, p[1 + R(2)], R(T), R(T));
        break;
      case 'ore':
        g.drawImage(list[B[o.host]].tex[v], 0, 0);
        for (let i = 0; i < 3; i++) { const x = 2 + R(10), y = 2 + R(10); px(g, o.ore[0], x, y, 2 + R(2), 2); px(g, o.ore[0], x + 1, y + 2, 2, 1); px(g, o.ore[1], x, y); }
        break;
      case 'leaf': for (let y = 0; y < T; y += 2) for (let x = 0; x < T; x += 2) if (r() < .8) px(g, p[R(3)], x, y, 2, 2); break;
      case 'cap': px(g, p[0], 0, 0, T, T); px(g, p[1], 0, 0, T, 3); for (let i = 0; i < 3; i++) px(g, p[2], 1 + R(12), 3 + R(10), 2, 2); break;
      case 'log': px(g, p[0], 3, 0, 10, T); px(g, p[1], 3, 0, 2, T); px(g, p[1], 11, 0, 2, T); px(g, p[2], 7, R(8), 1, 6); break;
      case 'cactus': px(g, p[0], 4, 0, 8, T); px(g, p[1], 10, 0, 2, T); px(g, p[2], 6, 0, 1, T); for (let i = 0; i < 3; i++) px(g, p[2], R(2) ? 2 : 12, R(14), 2, 1); break;
      case 'stem': px(g, p[0], 5, 0, 6, T); px(g, p[1], 9, 0, 2, T); px(g, p[2], 6, 0, 1, T); break;
      case 'vine': px(g, p[0], 8, 0, 1, T); for (let i = 0; i < 3; i++) px(g, p[1], 5 + R(2) * 4, R(14), 3, 2); break;
      case 'reed': px(g, p[0], 5, 5, 1, 11); px(g, p[0], 10, 0, 1, T); px(g, p[1], 9, 1, 3, 5); break;
      case 'liquid': px(g, p[0], 0, 0, T, T); for (let i = 0; i < 4; i++) px(g, p[1], R(T), R(T), 2, 1); break;
      case 'glass': px(g, 'rgba(190,230,255,0.28)', 0, 0, T, T); px(g, 'rgba(255,255,255,0.7)', 0, 0, T, 1); px(g, 'rgba(255,255,255,0.7)', 0, 0, 1, T);
        px(g, 'rgba(120,170,210,0.7)', 0, T - 1, T, 1); px(g, 'rgba(120,170,210,0.7)', T - 1, 0, 1, T); px(g, 'rgba(255,255,255,0.85)', 3, 3, 2, 1); px(g, 'rgba(255,255,255,0.85)', 3, 4, 1, 2); break;
      case 'bench': px(g, '#9a6a3a', 1, 8, 14, 3); px(g, '#c08a50', 1, 8, 14, 1); px(g, '#5e3e1e', 2, 11, 2, 5); px(g, '#5e3e1e', 12, 11, 2, 5); px(g, '#8a8f98', 5, 5, 4, 3); px(g, '#5a3a1a', 8, 3, 1, 5); break;
      case 'furnace': px(g, '#6a727d', 1, 2, 14, 14); px(g, '#8e959f', 1, 2, 14, 2); px(g, '#575e69', 1, 14, 14, 2); px(g, '#1a1020', 4, 7, 8, 7); px(g, '#ff8a1f', 5, 10, 6, 4); px(g, '#ffd27a', 7, 11, 2, 3); break;
      case 'torch': px(g, p[0], 7, 8, 2, 8); px(g, p[1], 6, 4, 4, 4); px(g, p[2], 7, 5, 2, 3); break;
      case 'plant': plant(g, o.shape, p, r); break;
    }
    return c;
  }
  const solid = new Uint8Array(256), soft = new Uint8Array(256), liquid = new Uint8Array(256);
  for (const b of list) {
    solid[b.id] = SOLID.includes(b.kind) ? 1 : 0; soft[b.id] = SOFT.includes(b.kind) ? 1 : 0; liquid[b.id] = b.kind === 'liquid' ? 1 : 0;
    b.tex = b.id ? [0, 1, 2, 3].map(v => build(b, v)) : null;
  }
  Game.B = B;
  const color = id => { const k = list[id]; if (!k) return '#888';
    if (k.kind === 'ore') return list[B[k.o.host]].pal[0]; if (k.kind === 'glass') return '#a8d0e8';
    return k.pal && typeof k.pal[0] === 'string' ? k.pal[0] : '#888'; };
  return { list, B, solid, soft, liquid, color };
})();
