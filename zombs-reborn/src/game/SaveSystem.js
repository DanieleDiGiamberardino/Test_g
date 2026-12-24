import {
  SKILLS, ITEM_SLOTS, RARITIES, WORLD_SIZE, AFFIXES, ITEM_SETS, AUTO_SALVAGE_RARITIES,
} from '../data/config.js';
import { Save } from '../core/Save.js';
import { initState } from './GameState.js';
import { refreshHeroStats } from './HeroSystem.js';
import { sanitizeEnhance } from './EnhanceSystem.js';
import { sanitizeTalents } from './TalentSystem.js';
import { dropItem } from './LootSystem.js';
import { isProtected } from './InventorySystem.js';

const PRE_2A_KEY = 'idle_rpg_save_v1_pre2a';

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
    enhance: game.enhance,
    talents: game.talents,
    autoSalvage: game.autoSalvage,
    // Solo il loot prezioso ancora a terra sopravvive al ricaricamento
    groundLoot: game.drops.filter((d) => d.kind === 'item' && isProtected(d.item)).map((d) => d.item),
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
// I salvataggi precedenti non hanno affissi: restano senza, niente nuovo tiro
const normalizeItem = (item) => {
  const { setId, ...rest } = item;
  return {
    ...rest,
    affixes: (Array.isArray(item.affixes) ? item.affixes : []).filter((a) => AFFIXES[a?.key] && Number.isFinite(a.value)),
    ...(ITEM_SETS[setId] ? { setId } : {}),
  };
};
const num = (v, fallback, min = 0) => (Number.isFinite(v) ? Math.max(min, v) : fallback);

// Ritorna il salvataggio caricato, o null se non c'è (o è illeggibile)
export function loadGame(game) {
  const d = Save.load();
  if (!d) return null;
  // Copia di sicurezza, una volta sola, prima di convertire un salvataggio di Fase 1
  if (d.enhance === undefined) Save.preserve(PRE_2A_KEY, d);
  try {
    initState(game, d.worldSeed);
    game.gold = num(d.gold, 0);
    game.fragments = num(d.fragments, 0);
    game.kills = num(d.kills, 0);
    game.bossKills = num(d.bossKills, 0);
    game.nextUid = num(d.nextUid, game.nextUid, 1);
    game.inventory = (d.inventory || []).filter(isValidItem).map(normalizeItem);
    for (const { id } of ITEM_SLOTS) {
      game.equipped[id] = isValidItem(d.equipped?.[id]) ? normalizeItem(d.equipped[id]) : null;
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
    game.enhance = sanitizeEnhance(d.enhance);
    game.talents = sanitizeTalents(d.talents, h.level);
    for (const rarity of AUTO_SALVAGE_RARITIES) game.autoSalvage[rarity] = Boolean(d.autoSalvage?.[rarity]);
    h.stats = null;
    refreshHeroStats(game);
    h.hp = Math.min(h.stats.maxHp, num(d.hero.hp, h.stats.maxHp, 1));
    h.mana = Math.min(h.stats.maxMana, num(d.hero.mana, h.stats.maxMana));
    game.camera = { x: h.x, y: h.y };
    for (const item of (d.groundLoot || []).filter(isValidItem)) dropItem(game, h, normalizeItem(item), { spread: 40, silent: true });
    return d;
  } catch (e) {
    console.warn('Errore caricamento salvataggio:', e);
    return null;
  }
}
