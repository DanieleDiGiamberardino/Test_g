// Piante multi-sala delle spedizioni (coordinate mondo). Il percorso va sempre da sud a nord.
// Sale: cerchi o rettangoli; `waves` = ondate della spedizione che vi si affrontano, una dopo l'altra;
// `ambush` = compaiono solo quando qualcuno entra. Corridoi: `a` è la sala in basso o a sinistra.
// Un corridoio con `barrier` porta al Boss e resta chiuso oltre quella quota finché serve
export const CORRIDOR_WIDTH = 170;
export const PILLAR_RADIUS = 46;
export const BOSS_ROOM = { x: 1440, y: 520, radius: 420 };

const circle = (x, y, radius) => ({ x, y, radius });
// Centrato in (cx, cy)
const rect = (cx, cy, w, h) => ({ x: cx - w / 2, y: cy - h / 2, w, h });
const span = (x0, x1, y0, y1) => ({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
const upright = (y0, y1) => span(1355, 1525, y0, y1);
const flat = (x0, x1, cy) => span(x0, x1, cy - CORRIDOR_WIDTH / 2, cy + CORRIDOR_WIDTH / 2);

const pillars = (...list) => list.map(([x, y]) => ({ x, y }));
const corners = (cx, cy, dx, dy) => pillars([cx - dx, cy - dy], [cx + dx, cy - dy], [cx - dx, cy + dy], [cx + dx, cy + dy]);

const boss = { id: 'boss', name: 'Sala Boss', shape: BOSS_ROOM, boss: true, pillars: corners(1440, 520, 200, 170) };

const layout = (id, name, data) => ({ id, name, ...data, rooms: [...data.rooms, boss] });

export const DUNGEON_LAYOUTS = {
  catacomb: layout('catacomb', 'Catacomba Lineare', {
    entry: { x: 1440, y: 2660 },
    rooms: [
      { id: 'entry', shape: circle(1440, 2600, 220) },
      { id: 'hall', critical: true, waves: [0], shape: rect(1440, 2030, 600, 400), pillars: pillars([1270, 1950], [1610, 2110]) },
      { id: 'crypt', critical: true, waves: [1, 2], shape: rect(1440, 1380, 600, 500), pillars: corners(1440, 1385, 170, 115) },
      { id: 'alcove', alcove: true, shape: circle(2200, 1380, 200), pillars: [] },
    ],
    corridors: [
      { a: 'entry', b: 'hall', shape: upright(2100, 2500) },
      { a: 'hall', b: 'crypt', shape: upright(1500, 1960) },
      { a: 'crypt', b: 'alcove', shape: flat(1620, 2150, 1380) },
      { a: 'crypt', b: 'boss', shape: upright(780, 1260), barrier: 1035 },
    ],
    spots: { chest: { x: 1620, y: 1190 }, treasure: { x: 2290, y: 1380 }, shrine: { x: 1200, y: 2180 } },
  }),
  treasure_cross: layout('treasure_cross', 'Crocevia del Tesoro', {
    entry: { x: 1440, y: 2650 },
    rooms: [
      { id: 'entry', shape: circle(1440, 2600, 200) },
      { id: 'hub', critical: true, waves: [0, 1, 2], shape: rect(1440, 1750, 700, 700), pillars: corners(1440, 1750, 180, 180) },
      { id: 'alcove', alcove: true, shape: circle(560, 1750, 220), pillars: [] },
      { id: 'sanctum', alcove: true, shape: circle(2320, 1750, 220), pillars: [] },
    ],
    corridors: [
      { a: 'entry', b: 'hub', shape: upright(1970, 2520) },
      { a: 'alcove', b: 'hub', shape: flat(650, 1220, 1750) },
      { a: 'hub', b: 'sanctum', shape: flat(1660, 2230, 1750) },
      { a: 'hub', b: 'boss', shape: upright(780, 1530), barrier: 1170 },
    ],
    spots: { chest: { x: 1720, y: 1470 }, treasure: { x: 470, y: 1750 }, shrine: { x: 2360, y: 1750 } },
  }),
  abyss_bridge: layout('abyss_bridge', 'Ponte dell’Abisso', {
    entry: { x: 1440, y: 2670 },
    rooms: [
      { id: 'entry', shape: circle(1440, 2620, 190) },
      { id: 'court', critical: true, waves: [0, 1], shape: rect(1440, 2090, 800, 480), pillars: corners(1440, 2095, 210, 105) },
      { id: 'bridge', critical: true, waves: [2], ambush: true, shape: span(1355, 1525, 1150, 1920), pillars: [] },
      { id: 'alcove', alcove: true, shape: circle(640, 2090, 200), pillars: [] },
    ],
    corridors: [
      { a: 'entry', b: 'court', shape: upright(2200, 2550) },
      { a: 'court', b: 'bridge', shape: upright(1790, 2030) },
      { a: 'alcove', b: 'court', shape: flat(720, 1170, 2090) },
      { a: 'bridge', b: 'boss', shape: upright(800, 1280), barrier: 1040 },
    ],
    spots: { chest: { x: 1760, y: 1920 }, treasure: { x: 550, y: 2090 }, shrine: { x: 1760, y: 2260 } },
  }),
  citadel: layout('citadel', 'Cittadella', {
    entry: { x: 1440, y: 2670 },
    rooms: [
      { id: 'entry', shape: circle(1440, 2620, 190) },
      { id: 'yard', critical: true, waves: [0, 1], shape: rect(1440, 2100, 800, 500), pillars: corners(1440, 2100, 210, 110) },
      { id: 'keep', critical: true, waves: [2], shape: rect(1440, 1375, 800, 450), pillars: corners(1440, 1375, 190, 100) },
      { id: 'alcove', alcove: true, shape: circle(2250, 1375, 200), pillars: [] },
    ],
    corridors: [
      { a: 'entry', b: 'yard', shape: upright(2200, 2550) },
      { a: 'yard', b: 'keep', shape: upright(1470, 1980) },
      { a: 'keep', b: 'alcove', shape: flat(1710, 2180, 1375) },
      { a: 'keep', b: 'boss', shape: upright(800, 1280), barrier: 1040 },
    ],
    spots: { chest: { x: 1090, y: 1200 }, treasure: { x: 2340, y: 1375 }, shrine: { x: 1760, y: 2290 } },
  }),
};
