// Nebbia di guerra: cosa l'eroe ha già visto. Nelle regioni una griglia 30×30 salvata per eroe; nelle
// spedizioni sale e corridoi, solo in memoria. Regole pure, senza tiri: il disegno sta in `render/FogRenderer.js`.
// Si accende con `game.fogOn` (`main.js` e vista co-op): i `Game` headless vedono tutto
import { ZONES, ENEMY_TYPES, WORLD_SIZE } from '../data/config.js';
import { inShape } from './DungeonLayout.js';

export const GRID = 30;
export const CELL = WORLD_SIZE / GRID;
export const REVEAL_RADIUS = 420;
// Prima del risveglio dei nemici (60 px, `DungeonRooms.js`)
export const ROOM_MARGIN = 140;
const BYTES = Math.ceil((GRID * GRID) / 8);

const cellOf = (v) => Math.max(0, Math.min(GRID - 1, Math.floor(v / CELL)));

// Svela le celle attorno a un punto; `true` se ce n'è almeno una nuova
export function revealCells(cells, x, y, radius = REVEAL_RADIUS) {
  const cx = (cellOf(x) + 0.5) * CELL;
  const cy = (cellOf(y) + 0.5) * CELL;
  let fresh = false;
  for (let row = cellOf(cy - radius); row <= cellOf(cy + radius); row++) {
    for (let col = cellOf(cx - radius); col <= cellOf(cx + radius); col++) {
      const i = row * GRID + col;
      if (cells[i] || Math.hypot((col + 0.5) * CELL - cx, (row + 0.5) * CELL - cy) > radius) continue;
      cells[i] = 1;
      fresh = true;
    }
  }
  return fresh;
}

// Prima visita, salvataggio vecchio o rovinato: tutta la regione se il suo Boss è nel Bestiario,
// altrimenti l'area sicura e i Portali già scoperti
export function seedRegion(game, zone) {
  const cells = new Uint8Array(GRID * GRID);
  const boss = zone.spawns.find((s) => ENEMY_TYPES[s.type].isBoss);
  if (boss && game.bestiary[boss.type] > 0) return cells.fill(1);
  revealCells(cells, zone.village.x, zone.village.y, Math.max(REVEAL_RADIUS, zone.village.radius + CELL));
  for (const w of zone.waypoints) if (game.discoveredPortals.includes(w.id)) revealCells(cells, w.x, w.y);
  return cells;
}

function exploreRegion(game, heroes) {
  const zone = ZONES[game.currentZone] || ZONES.lightshire;
  let fresh = false;
  if (!game.explored[zone.id]) {
    game.explored[zone.id] = seedRegion(game, zone);
    fresh = true;
  }
  for (const h of heroes) fresh = revealCells(game.explored[zone.id], h.x, h.y) || fresh;
  return fresh;
}

// `game.dungeonSeen` riparte a ogni ingresso: fuori dalla spedizione è null
function exploreDungeon(game, heroes) {
  const { id, layout, open } = game.dungeon;
  if (game.dungeonSeen?.id !== id) game.dungeonSeen = { id, parts: new Set() };
  const { parts } = game.dungeonSeen;
  const before = parts.size;
  for (const part of [...layout.rooms, ...layout.corridors]) {
    // La Sala del Boss resta ignota finché la barriera è chiusa
    if (parts.has(part) || (part.boss && !open)) continue;
    if (heroes.some((h) => inShape(part.shape, h.x, h.y, -ROOM_MARGIN))) parts.add(part);
  }
  return parts.size > before;
}

// Un passo: l'eroe e, nella vista di squadra, i compagni. `true` se si è scoperto qualcosa
export function updateExplore(game) {
  if (!game.fogOn) return false;
  // Un compagno appena arrivato non ha ancora una posizione
  const allies = game.allies ? [...game.allies.values()].map((a) => a.hero).filter((h) => h.x || h.y) : [];
  const heroes = [game.hero, ...allies];
  if (!game.dungeon) game.dungeonSeen = null;
  const fresh = game.dungeon ? exploreDungeon(game, heroes) : exploreRegion(game, heroes);
  if (fresh) game.exploreSeq = (game.exploreSeq || 0) + 1;
  return fresh;
}

export const isPartSeen = (game, part) => !game.fogOn || Boolean(game.dungeonSeen?.parts.has(part));

// Il punto è già stato visto? Vale all'aperto e in spedizione
export function isKnown(game, x, y) {
  if (!game.fogOn) return true;
  if (game.dungeon) return [...(game.dungeonSeen?.parts || [])].some((p) => inShape(p.shape, x, y, -20));
  return game.explored[game.currentZone]?.[cellOf(y) * GRID + cellOf(x)] === 1;
}

// La prossima sala del percorso ancora ignota: la minimappa ne dà solo un accenno
export const nextUnseenRoom = (game) => game.dungeon.layout.rooms.find((r) => (r.critical || r.boss) && !isPartSeen(game, r)) || null;

// Salvataggio: un bit per cella, in base64
export function encodeExplored(explored) {
  return Object.fromEntries(Object.entries(explored).map(([id, cells]) => {
    const bytes = new Uint8Array(BYTES);
    cells.forEach((on, i) => { if (on) bytes[i >> 3] |= 1 << (i & 7); });
    return [id, btoa(String.fromCharCode(...bytes))];
  }));
}

// Una regione illeggibile si scarta: alla prossima visita riparte da `seedRegion`
export function decodeExplored(saved) {
  const out = {};
  if (!saved || typeof saved !== 'object') return out;
  for (const id of Object.keys(ZONES)) {
    if (!Object.hasOwn(saved, id) || typeof saved[id] !== 'string') continue;
    let raw;
    try { raw = atob(saved[id]); } catch { continue; }
    if (raw.length !== BYTES) continue;
    out[id] = Uint8Array.from({ length: GRID * GRID }, (_, i) => (raw.charCodeAt(i >> 3) >> (i & 7)) & 1);
  }
  return out;
}
