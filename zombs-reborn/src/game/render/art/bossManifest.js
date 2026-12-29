// Boss a pezzi: stesso scheletro dei nemici comuni (foeManifest.js), a tratto fine perché si vedono da vicino. In più hanno
// il pezzo `wound`, le crepe accese che si montano sotto metà vita. L'Obelisco è fermo: una figura sola
import { ENEMY_TYPES } from '../../../data/enemies.js';
import { VOID, HUNTER, OBELISK } from '../../../data/variants.js';
import { DUNGEON_BOSSES } from '../../../data/dungeonBosses.js';
import { add } from './foeManifest.js';
import { palette } from './foes/palette.js';
import { boxOf, mobDoc } from './mobKit.js';
import { king, ashLord, hunter, obelisk } from './bosses/zone.js';
import { duneDragon, frostDragon, obsidianDragon } from './bosses/dragons.js';
import { archivist, oracle } from './bosses/seers.js';
import { baron, matriarch } from './bosses/courtiers.js';
import { smith, devourer } from './bosses/furnaces.js';
import { ossarch, titan } from './bosses/wardens.js';
import { chatelaine, sovereign } from './bosses/thrones.js';
import { BOSS_SIGNS } from './bosses/signs.js';

const REALM = { ratkin_king: king, ash_lord: ashLord, dune_dragon: duneDragon, frost_dragon: frostDragon, obsidian_dragon: obsidianDragon };
const HALLS = {
  crypt: archivist, den: baron, forge: smith, ossuary: ossarch, citadel: titan, bastion: chatelaine, vault: oracle, furnace: devourer, spire: matriarch, throne: sovereign,
};

export function bossEntries() {
  const out = {};
  for (const [id, shape] of Object.entries(REALM)) {
    const { color, accent, radius } = ENEMY_TYPES[id];
    add(out, id, shape, { color, accent, radius, fine: true });
    add(out, `void_${id}`, shape, { color: VOID.color, accent: VOID.accent, radius, tier: 'torment', isVoid: true, marked: true, fine: true });
  }
  add(out, HUNTER.id, hunter, { color: '#3b3486', accent: HUNTER.accent, radius: HUNTER.radius, fine: true });
  for (const [id, b] of Object.entries(DUNGEON_BOSSES)) add(out, `boss_${id}`, HALLS[id], { color: b.color, accent: b.accent, radius: b.radius, fine: true });
  const { def } = OBELISK;
  const stone = palette('#4a2a6e', def.accent);
  out[`mob/${def.id}`] = { draw: (k) => `<g transform="translate(8 10)">${obelisk(k, stone)}</g>`, w: 80, h: 76, ax: 40, ay: 66, ox: 8, oy: 10, r: 23, top: 2, res: 3, stroke: 1.15, tints: [], doc: mobDoc };
  // Braci della Frenesia e filamenti della Rigenerazione, comuni a tutti
  for (const [id, draw] of Object.entries(BOSS_SIGNS)) {
    const [x, y, w, h] = boxOf([draw]);
    out[`boss/${id}`] = { draw: (k) => `<g transform="translate(${-x} ${-y})">${draw(k)}</g>`, w, h, ax: -x, ay: -y, res: 3, stroke: 0.7, tints: [], doc: mobDoc };
  }
  return out;
}
