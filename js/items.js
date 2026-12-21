// Items, mining rules (tool power / hardness / drops) and crafting recipes. Data only: easy to extend.
Game.I = { COPPER_BAR: 128, IRON_BAR: 129, GOLD_BAR: 130, WOOD_PICK: 140, COPPER_PICK: 141, IRON_PICK: 142, GOLD_PICK: 143, WOOD_SWORD: 144, COPPER_SWORD: 145, IRON_SWORD: 146, GOLD_SWORD: 147,
  RAW_MEAT: 150, COOKED_MEAT: 151, RAW_FISH: 152, COOKED_FISH: 153, APPLE: 154, CACTUS_FRUIT: 155, JUNGLE_FRUIT: 156 };
Game.Items = (() => {
  const B = Game.B, I = Game.I, T = Game.Config.TILE, U = Game.Util, bl = Game.Blocks;
  const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const list = [], byId = {}, add = it => { list.push(it); byId[it.id] = it; return it; };
  const PRETTY = { LOG: 'Wood', PLANK: 'Wood Plank', JGRASS: 'Jungle Grass', CGRASS: 'Corrupt Grass', EBON: 'Ebonstone', COPPER: 'Copper Ore',
    IRON: 'Iron Ore', GOLD: 'Gold Ore', FROSTITE: 'Frostite Ore', MAGMITE: 'Magmite Ore', SHADOWITE: 'Shadowite Ore', GLOWCAP: 'Glowcap Crystal',
    BRICK: 'Stone Brick', SANDBRICK: 'Sandstone Brick', ICEBRICK: 'Ice Brick', MOSSBRICK: 'Mossy Brick', OBSBRICK: 'Obsidian Brick',
    SHADOWBRICK: 'Shadow Brick', CAP: 'Blue Cap', CAP2: 'Red Cap', MUSHSTEM: 'Mushroom Stem', PINELEAF: 'Pine Leaves', JLEAF: 'Jungle Leaves',
    SWLEAF: 'Swamp Leaves', CORLEAF: 'Corrupt Leaves', HANGMOSS: 'Hanging Moss', DEADLOG: 'Charred Wood', THORNLOG: 'Thorn Wood',
    DEADBUSH: 'Dead Bush', FROSTBUSH: 'Frost Bush', GLOWSHROOM: 'Glowshroom', SEAGRASS: 'Seagrass', CORTHORN: 'Corrupt Thorn', WORKBENCH: 'Workbench' };
  const nice = n => PRETTY[n] || n[0] + n.slice(1).toLowerCase();
  bl.list.forEach(b => { if (b.id && b.kind !== 'liquid') add({ id: b.id, name: nice(b.name), kind: 'block', stack: 999, icon: b.tex[0] }); });

  const cv = () => { const c = U.canvas(T, T); return [c, c.getContext('2d')]; };
  const bar = (name, id, mid, light, dark) => { const [c, g] = cv();
    px(g, light, 4, 6, 9, 3); px(g, mid, 2, 9, 12, 5); px(g, light, 2, 9, 12, 1); px(g, dark, 2, 13, 12, 1);
    add({ id, name, kind: 'mat', stack: 999, icon: c }); };
  bar('Copper Bar', I.COPPER_BAR, '#d97b3a', '#ffb070', '#8a4a1e');
  bar('Iron Bar', I.IRON_BAR, '#b8bcc4', '#e8ecf4', '#6a707a');
  bar('Gold Bar', I.GOLD_BAR, '#f2c94c', '#fff0a0', '#a07a1c');
  const pick = (name, id, head, hl, power, speed) => { const [c, g] = cv();
    for (let i = 0; i < 9; i++) px(g, '#8a5a30', 2 + i, 13 - i, 2, 2);
    px(g, head, 5, 3, 2, 3); px(g, head, 7, 2, 6, 2); px(g, head, 13, 3, 2, 3); px(g, head, 14, 5, 1, 3); px(g, hl, 7, 2, 6, 1);
    add({ id, name, kind: 'tool', stack: 1, icon: c, tool: { power, speed, pick: true, col: hl } }); };
  pick('Wood Pickaxe', I.WOOD_PICK, '#b8844a', '#d8a468', 1, 2);
  pick('Copper Pickaxe', I.COPPER_PICK, '#d97b3a', '#ffb070', 2, 3);
  pick('Iron Pickaxe', I.IRON_PICK, '#b8bcc4', '#f0f4fc', 3, 4.5);
  pick('Gold Pickaxe', I.GOLD_PICK, '#f2c94c', '#fff0a0', 4, 6);
  const sword = (name, id, blade, hl, dmg) => { const [c, g] = cv();
    for (let i = 0; i < 9; i++) { px(g, blade, 5 + i, 10 - i, 2, 2); px(g, hl, 6 + i, 10 - i, 1, 1); }
    px(g, '#c8a050', 3, 10, 5, 2); px(g, '#c8a050', 5, 8, 2, 5); px(g, '#8a5a30', 2, 13, 3, 2);
    add({ id, name, kind: 'tool', stack: 1, icon: c, tool: { power: 0, speed: 1, dmg, col: hl, sword: true } }); };
  sword('Wood Sword', I.WOOD_SWORD, '#b8844a', '#d8a468', 4); sword('Copper Sword', I.COPPER_SWORD, '#d97b3a', '#ffb070', 6);
  sword('Iron Sword', I.IRON_SWORD, '#b8bcc4', '#f0f4fc', 9); sword('Gold Sword', I.GOLD_SWORD, '#f2c94c', '#fff0a0', 13);
  const meat = (name, id, c1, c2, f) => { const [c, g] = cv();
    px(g, c1, 4, 3, 6, 6); px(g, c1, 3, 4, 1, 4); px(g, c1, 10, 4, 1, 4); px(g, c2, 5, 4, 3, 2);
    px(g, '#f4ecd8', 9, 8, 3, 2); px(g, '#f4ecd8', 11, 10, 3, 2); px(g, '#f4ecd8', 13, 9, 2, 2);
    add({ id, name, kind: 'food', stack: 99, icon: c, ...f }); };
  const fish = (name, id, c1, c2, f) => { const [c, g] = cv();
    px(g, c1, 2, 5, 8, 5); px(g, c1, 10, 6, 2, 3); px(g, c1, 12, 4, 2, 7); px(g, c2, 3, 8, 6, 1); px(g, c2, 4, 4, 4, 1); px(g, '#1a1020', 4, 6, 1, 1);
    add({ id, name, kind: 'food', stack: 99, icon: c, ...f }); };
  meat('Raw Meat', I.RAW_MEAT, '#c0504a', '#e07a72', { hunger: 18, risk: .3, crumb: '#c0504a' }); meat('Cooked Meat', I.COOKED_MEAT, '#8a4a2a', '#b8703e', { hunger: 50, heal: 10, cure: 1, crumb: '#9a5a30' });
  fish('Raw Fish', I.RAW_FISH, '#6aa8d8', '#a8d4f0', { hunger: 12, risk: .3, crumb: '#6aa8d8' }); fish('Cooked Fish', I.COOKED_FISH, '#c8863a', '#e8aa5a', { hunger: 35, heal: 8, cure: 1, crumb: '#d09040' });
  const fruit = (name, id, draw, f) => { const [c, g] = cv(); draw(g); add({ id, name, kind: 'food', stack: 99, icon: c, ...f }); };
  fruit('Apple', I.APPLE, g => { px(g, '#d8332f', 4, 5, 8, 8); px(g, '#d8332f', 3, 6, 10, 6); px(g, '#f06a5a', 5, 6, 2, 2); px(g, '#7a4a2b', 8, 3, 1, 3); px(g, '#4a9a3a', 9, 3, 3, 2); }, { hunger: 14, heal: 2, crumb: '#e8d0a0' });
  fruit('Cactus Fruit', I.CACTUS_FRUIT, g => { px(g, '#d8458a', 4, 5, 8, 8); px(g, '#d8458a', 3, 6, 10, 6); px(g, '#f27ab0', 5, 6, 2, 2); px(g, '#3f8f4a', 6, 3, 4, 3); px(g, '#1f1020', 6, 9); px(g, '#1f1020', 9, 8); }, { hunger: 10, heal: 2, crumb: '#f27ab0' });
  fruit('Jungle Fruit', I.JUNGLE_FRUIT, g => { px(g, '#f2a23a', 4, 5, 8, 8); px(g, '#f2a23a', 3, 6, 10, 6); px(g, '#ffd27a', 5, 6, 2, 2); px(g, '#2faa3c', 8, 2, 4, 3); px(g, '#1b7a2c', 9, 3, 2, 1); }, { hunger: 16, heal: 3, crumb: '#ffd27a' });
  // armor: id = 160 + tier * 4 + slot. `def` = share of monster damage blocked.
  [['Copper', '#d97b3a', '#ffb070', .24], ['Iron', '#b8bcc4', '#f0f4fc', .4], ['Gold', '#f2c94c', '#fff0a0', .52], ['Diamond', '#5fe0ff', '#e0fbff', .68]].forEach(([mat, col, hl, total], t) =>
    [['Helmet', .2, [[3, 3, 10, 4], [3, 7, 3, 5], [10, 7, 3, 5]]], ['Chestplate', .4, [[2, 3, 4, 4], [10, 3, 4, 4], [4, 5, 8, 9]]], ['Leggings', .25, [[4, 3, 8, 4], [4, 7, 3, 7], [9, 7, 3, 7]]], ['Boots', .15, [[3, 6, 3, 7], [10, 6, 3, 7], [2, 11, 4, 2], [10, 11, 4, 2]]]].forEach(([part, share, rects], slot) => {
      const [c, g] = cv(); for (const [x, y, w, h] of rects) { px(g, col, x, y, w, h); px(g, hl, x, y, w, 1); }
      add({ id: 160 + t * 4 + slot, name: mat + ' ' + part, kind: 'armor', stack: 1, icon: c, armor: { slot, def: total * share, col, hl } });
    }));
  return { list, byId };
})();

// Mining: power = minimum pickaxe tier (0 = bare hands), hard = seconds at speed 1.
Game.Mining = (() => {
  const B = Game.B, bl = Game.Blocks;
  const power = new Uint8Array(256), hard = new Float32Array(256), needsSupport = new Uint8Array(256);
  const KIND = { solid: [1, 2], brick: [1, 2.5], ore: [2, 3], leaf: [0, .15], plant: [0, .05], vine: [0, .1], reed: [0, .1], log: [0, 1.2],
    cactus: [0, .5], stem: [0, .8], cap: [0, 1], glass: [0, .5], bench: [0, .8], furnace: [0, .8], torch: [0, .05] };
  const OV = { DIRT: [0, .6], GRASS: [0, .6], SAND: [0, .5], SNOW: [0, .5], MUD: [0, .7], MYCELIUM: [0, .7], MOSS: [0, .7], JGRASS: [0, .7],
    CGRASS: [0, .8], ASH: [0, .8], PLANK: [0, .8], STONE: [1, 2], SANDSTONE: [1, 1.8], ICE: [1, 1.5], COAL: [1, 2.4], COPPER: [1, 2.6],
    FOSSIL: [1, 2.2], PEAT: [1, 1.6], IRON: [2, 3.2], JADE: [2, 3.2], FROSTITE: [2, 3.2], GLOWCAP: [2, 3.2], PEARL: [2, 3], BASALT: [2, 3.5],
    EBON: [2, 3.5], GOLD: [3, 4], MAGMITE: [3, 4], SHADOWITE: [3, 4], OBSIDIAN: [3, 5], DIAMOND: [4, 5] };
  bl.list.forEach(b => { if (!b.id) return; const v = OV[b.name] || KIND[b.kind] || [1, 2]; power[b.id] = v[0]; hard[b.id] = v[1];
    if (['plant', 'reed', 'cactus', 'bench', 'furnace'].includes(b.kind)) needsSupport[b.id] = 1; });
  const DROP = { GRASS: B.DIRT, JGRASS: B.MUD, MOSS: B.MUD, MYCELIUM: B.MUD, CGRASS: B.EBON };
  const BONUS = { LEAVES: [[Game.I.APPLE, .08]], JLEAF: [[Game.I.JUNGLE_FRUIT, .12]], CACTUS: [[Game.I.CACTUS_FRUIT, .35]] };      // extra chance drops
  const bonus = id => BONUS[bl.list[id].name] || null;
  const drop = id => { const b = bl.list[id];
    if (DROP[b.name]) return DROP[b.name];
    if (['leaf', 'vine', 'reed', 'plant'].includes(b.kind) && !['GLOWSHROOM', 'CORAL'].includes(b.name)) return 0;
    return id; };
  return { power, hard, needsSupport, drop, bonus };
})();

Game.Recipes = (() => {
  const B = Game.B, I = Game.I, WB = B.WORKBENCH, FU = B.FURNACE;
  const R = (out, n, inp, station = 0) => ({ out, n, in: inp, station });
  return [
    R(B.PLANK, 4, [[B.LOG, 1]]),
    R(B.TORCH, 4, [[B.COAL, 1], [B.PLANK, 1]]),
    R(B.WORKBENCH, 1, [[B.PLANK, 10]]),
    R(I.WOOD_PICK, 1, [[B.PLANK, 12]], WB),
    R(B.FURNACE, 1, [[B.STONE, 15]], WB),
    R(B.BRICK, 2, [[B.STONE, 4]], WB),
    R(B.SANDBRICK, 2, [[B.SANDSTONE, 4]], WB),
    R(B.GLASS, 1, [[B.SAND, 2]], FU),
    R(I.COPPER_BAR, 1, [[B.COPPER, 3]], FU),
    R(I.IRON_BAR, 1, [[B.IRON, 3]], FU),
    R(I.GOLD_BAR, 1, [[B.GOLD, 4]], FU),
    R(B.OBSBRICK, 2, [[B.OBSIDIAN, 2]], FU),
    R(I.COOKED_MEAT, 1, [[I.RAW_MEAT, 1]], FU),
    R(I.COOKED_FISH, 1, [[I.RAW_FISH, 1]], FU),
    R(I.WOOD_SWORD, 1, [[B.PLANK, 7]], WB),
    R(I.COPPER_SWORD, 1, [[I.COPPER_BAR, 6], [B.PLANK, 2]], WB),
    R(I.IRON_SWORD, 1, [[I.IRON_BAR, 8], [B.PLANK, 2]], WB),
    R(I.GOLD_SWORD, 1, [[I.GOLD_BAR, 10], [B.PLANK, 2]], WB),
    R(I.COPPER_PICK, 1, [[I.COPPER_BAR, 8], [B.PLANK, 4]], WB),
    R(I.IRON_PICK, 1, [[I.IRON_BAR, 10], [B.PLANK, 4]], WB),
    R(I.GOLD_PICK, 1, [[I.GOLD_BAR, 12], [B.PLANK, 4]], WB),
    ...[I.COPPER_BAR, I.IRON_BAR, I.GOLD_BAR, B.DIAMOND].flatMap((mat, t) => [5, 8, 7, 4].map((n, slot) => R(160 + t * 4 + slot, 1, [[mat, n]], WB)))
  ];
})();
