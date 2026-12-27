// La vista co-op: un Game che non simula e non salva mai. Renderer e HUD la leggono come una partita
import { getChapter, ZONES } from '../data/config.js';
import { createStorage, withStorage } from '../coop/memoryStorage.js';
import { Game } from '../game/Game.js';
import { generateWorld } from '../game/WorldSystem.js';
import { layoutFor, pillarNodes } from '../game/DungeonLayout.js';
import { getZone } from '../game/ZoneSystem.js';

// `fields` = gli stessi campi che il server importa da HELLO_HERO
export function createView(fields, { sound, onHudUpdate, onWorldChange } = {}) {
  const view = withStorage(createStorage(), () => new Game({ sound, onHudUpdate, onWorldChange }));
  Object.assign(view, structuredClone(fields));
  Object.assign(view, {
    started: false, inMenu: false, paused: false, panel: null, overlay: null, rerun: null, offlineReport: null,
    mobs: [], projectiles: [], areas: [], pools: [], blasts: [], shots: [], drops: [], pings: [], nodes: [], packs: [],
    allies: new Map(), youId: null, dungeon: null, worldKey: null,
  });
  return view;
}

// Zona o spedizione diversa: il terreno e gli ostacoli si rigenerano dal seme del server
export function setWorld(view, seed, zone, dungeonId) {
  const key = `${seed}|${zone}|${dungeonId || ''}`;
  if (view.worldKey === key) return false;
  view.worldKey = key;
  view.worldSeed = seed;
  view.currentZone = ZONES[zone] ? zone : 'lightshire';
  view.chapter = getChapter(getZone(view).chapterId);
  view.nodes = [];
  view.mobs = [];
  if (dungeonId) view.nodes = pillarNodes(layoutFor(dungeonId));
  else generateWorld(view);
  view.nodeGrid.rebuild(view.nodes);
  for (const list of [view.particles, view.floatingTexts, view.decals, view.rings, view.slashes, view.lightnings, view.impacts, view.fx]) list.length = 0;
  view.onWorldChange?.();
  return true;
}
