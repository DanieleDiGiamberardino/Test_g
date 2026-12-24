import { SKILLS, ITEM_SLOTS, RARITIES, WORLD_SIZE } from '../data/config.js';
import { Save } from '../core/Save.js';
import { initState } from './GameState.js';
import { refreshHeroStats } from './HeroSystem.js';

export function saveGame(game) {
  if (!game.started) return;
  const h = game.hero;
  const ok = Save.save({
    worldSeed: game.worldSeed,
    hero: {
      level: h.level,
      xp: h.xp,
      hp: Math.round(h.dead ? h.stats.maxHp : h.hp),
      mana: Math.round(h.mana),
      x: Math.round(h.x),
      y: Math.round(h.y),
    },
    gold: game.gold,
    fragments: game.fragments,
    kills: game.kills,
    bossKills: game.bossKills,
    nextUid: game.nextUid,
    inventory: game.inventory,
    equipped: game.equipped,
    skillLevels: game.skillLevels,
    quest: game.quest,
    progression: game.prog.serialize(),
    pendingDrafts: game.pendingDrafts,
    draftCount: game.draftCount,
    auto: game.auto.enabled,
  });
  if (!ok) return;
  const now = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  game.saveStatus = `Salvato ${now}`;
}

const isValidItem = (i) => Boolean(i && i.stats && RARITIES[i.rarity] && ITEM_SLOTS.some((s) => s.id === i.slot));
const num = (v, fallback, min = 0) => (Number.isFinite(v) ? Math.max(min, v) : fallback);

// Ritorna il salvataggio caricato, o null se non c'è (o è illeggibile)
export function loadGame(game) {
  const d = Save.load();
  if (!d) return null;
  try {
    initState(game, d.worldSeed);
    game.gold = num(d.gold, 0);
    game.fragments = num(d.fragments, 0);
    game.kills = num(d.kills, 0);
    game.bossKills = num(d.bossKills, 0);
    game.nextUid = num(d.nextUid, game.nextUid, 1);
    game.inventory = (d.inventory || []).filter(isValidItem);
    for (const { id } of ITEM_SLOTS) {
      game.equipped[id] = isValidItem(d.equipped?.[id]) ? d.equipped[id] : null;
    }
    for (const { id } of SKILLS) game.skillLevels[id] = num(d.skillLevels?.[id], 1, 1);
    game.quest = { index: num(d.quest?.index, 0), progress: num(d.quest?.progress, 0) };
    game.prog.load(d.progression);
    game.pendingDrafts = num(d.pendingDrafts, 0);
    game.draftCount = num(d.draftCount, 0);
    game.auto.enabled = Boolean(d.auto);

    const h = game.hero;
    h.level = num(d.hero.level, 1, 1);
    h.xp = num(d.hero.xp, 0);
    h.x = Math.min(WORLD_SIZE, num(d.hero.x, h.x));
    h.y = Math.min(WORLD_SIZE, num(d.hero.y, h.y));
    h.stats = null;
    refreshHeroStats(game);
    h.hp = Math.min(h.stats.maxHp, num(d.hero.hp, h.stats.maxHp, 1));
    h.mana = Math.min(h.stats.maxMana, num(d.hero.mana, h.stats.maxMana));
    game.camera = { x: h.x, y: h.y };
    return d;
  } catch (e) {
    console.warn('Errore caricamento salvataggio:', e);
    return null;
  }
}
