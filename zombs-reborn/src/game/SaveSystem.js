import {
  ITEM_SLOTS, WORLD_SIZE, ZONES, AUTO_SALVAGE_RARITIES, MAX_HERO_LEVEL, getXpForLevel, EXPEDITION_BY_ID, getClass,
} from '../data/config.js';
import { Save, STALE } from '../core/Save.js';
import { initState } from './GameState.js';
import { legacyHeroUid } from './heroUid.js';
import { refreshHeroStats } from './HeroSystem.js';
import { sanitizeEnhance } from './EnhanceSystem.js';
import { sanitizeTalents } from './TalentSystem.js';
import { applyXp, sanitizeParagon } from './ParagonSystem.js';
import { sanitizeBestiary } from './BestiarySystem.js';
import { isValidItem, normalizeItem } from './ItemData.js';
import { isDifficultyUnlocked, profileOf, recordUnlocks } from './DifficultySystem.js';
import { needsMigration7b, backup7b } from './Migration7b.js';
import { reconcileWithStash } from './StashSystem.js';
import { reconcileWithEscrow } from './TeamEscrow.js';
import { initSpawns } from './SpawnSystem.js';
import { sanitizePresets } from './PresetSystem.js';
import { loadZone } from './ZoneSystem.js';
import { needsMigration4, backup4, migrate4 } from './Migration4.js';
import { dropItem } from './LootSystem.js';
import { needsMigration3b, backup3b, migrate3b } from './Migration3b.js';
import { isProtected } from './InventorySystem.js';
import { writeSummary } from './SlotStore.js';
import { cleanName } from './heroName.js';
import { refreshMilestones } from './MilestoneSystem.js';
import { fillBounties } from './BountySystem.js';
import { needsMigration6, backup6, migrate6 } from './Migration6.js';
import { needsMigration9, backup9, migrate9 } from './Migration9.js';
import { needsMigrationT2, backupT2, migrateT2 } from './MigrationTappa2.js';
import { needsMigrationT3b, backupT3b, migrateT3b } from './MigrationTappa3b.js';
import { sanitizeLoadout, sanitizeCombos } from './LoadoutRules.js';
import { sanitizePortals } from './Portals.js';
import { encodeExplored } from './ExploreSystem.js';
import { recordMounts } from './MountSystem.js';
import { recordLooks } from './WardrobeSystem.js';
import { SAVE_SCHEMA, needsMigrationT4, backupT4, sanitizeHeroExtras, migrateT4 } from './MigrationTappa4.js';

const PRE_2A_KEY = 'idle_rpg_save_v1_pre2a';
const PRE_2B_KEY = 'idle_rpg_save_v1_pre2b';
const PRE_3_KEY = 'idle_rpg_save_v1_pre3';

// Ritorna true se la partita è stata scritta
export function saveGame(game, slot = game.saveSlot ?? Save.slot) {
  if (!game.started) return false;
  const h = game.hero;
  // Durante un dungeon si salva la posizione (e il loot) di Lightshire
  const outside = game.dungeon?.world;
  // Il loot di ogni zona visitata, non solo di quella in cui si trova l'eroe
  const groundDrops = [outside?.drops || game.drops, ...Object.values(game.zoneState).map((z) => z.drops)].flat();
  const payload = {
    schema: SAVE_SCHEMA,
    uid: game.heroUid,
    worldSeed: game.worldSeed,
    classId: h.classId,
    name: game.heroName,
    currentZone: game.currentZone,
    discoveredPortals: game.discoveredPortals,
    difficulty: game.difficulty,
    hero: {
      level: h.level,
      xp: h.xp,
      hp: Math.round(outside ? h.stats.maxHp * outside.hpPct : h.dead ? h.stats.maxHp : h.hp),
      mana: Math.round(h.mana),
      x: Math.round(outside ? outside.x : h.x),
      y: Math.round(outside ? outside.y : h.y),
    },
    gold: game.gold,
    fragments: game.fragments,
    kills: game.kills,
    bossKills: game.bossKills,
    nextUid: game.nextUid,
    inventory: game.inventory,
    equipped: game.equipped,
    skillVariants: game.skillVariants,
    equippedSkills: game.equippedSkills,
    skillCombos: game.skillCombos,
    enhance: game.enhance,
    talents: game.talents,
    paragon: game.paragon,
    bestiary: game.bestiary,
    dungeon: { cleared: game.dungeonClears, repeat: game.dungeonRepeat },
    autoSalvage: game.autoSalvage,
    skillAutoCast: game.skillAutoCast,
    presets: game.presets,
    // Solo il loot prezioso ancora a terra sopravvive al ricaricamento
    groundLoot: groundDrops.filter((d) => d.kind === 'item' && isProtected(d.item)).map((d) => d.item),
    quest: game.quest,
    relicSeen: game.relicSeen,
    relicRolls: game.relicRolls,
    auto: game.auto.enabled,
    milestones: game.milestones,
    bounties: game.bounties,
    warmth: Math.round(game.warmth),
    syncMax: game.syncMax,
    survival: game.survival,
    threat: game.threat,
    transmog: game.transmog,
    explored: encodeExplored(game.explored),
  };
  // Solo lo slot di questa partita ha un'ora attesa; l'ora cresce sempre, anche con due scritture nello stesso istante
  const expected = slot === game.saveSlot ? game.savedAt : null;
  const at = Math.max(Date.now(), (expected || 0) + 1);
  if (!Save.save(payload, slot, { expected, at })) {
    game.saveStatus = 'Salvataggio non riuscito';
    // Un avviso solo: l'autosave riproverebbe ogni pochi secondi
    const refused = Save.refusal(payload, slot, expected);
    if (refused === STALE) game.saveStatus = 'Non salva: ricarica la pagina';
    if (!game.saveWarned && refused) {
      game.saveWarned = true;
      game.pushToast('Salvataggio bloccato', refused === STALE
        ? 'Eroe aperto o modificato in un’altra scheda: ricarica la pagina.'
        : `Lo slot ${slot} contiene un altro eroe: non è stato toccato.`, refused === STALE ? 12000 : undefined);
    }
    return false;
  }
  game.saveWarned = false;
  if (slot === game.saveSlot) game.savedAt = at;
  writeSummary(slot, game);
  game.camp = recordUnlocks(profileOf(game), game.camp.unlocked) || game.camp;
  game.camp = recordMounts(profileOf(game)) || game.camp;
  recordLooks(game);
  const now = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  game.saveStatus = `Salvato ${now}`;
  return true;
}

const num = (v, fallback, min = 0) => (Number.isFinite(v) ? Math.max(min, v) : fallback);

// Un uid mancante o doppio renderebbe il pezzo incliccabile. Il primo conserva il suo, così i preset valgono
function repairUids(game) {
  const items = [...Object.values(game.equipped), ...game.inventory, ...game.drops.map((d) => d.item)].filter(Boolean);
  game.nextUid = items.reduce((next, i) => (Number.isInteger(i.uid) ? Math.max(next, i.uid + 1) : next), game.nextUid);
  const seen = new Set();
  for (const item of items) {
    if (!Number.isInteger(item.uid) || seen.has(item.uid)) item.uid = game.nextUid++;
    seen.add(item.uid);
  }
}

// Ritorna il salvataggio caricato, o null se non c'è (o è illeggibile)
export function loadGame(game, slot = game.saveSlot ?? Save.slot) {
  const d = Save.load(slot);
  if (!d) return null;
  // Copia di sicurezza, una volta sola, prima di convertire un salvataggio di Fase 1
  if (d.enhance === undefined) Save.preserve(PRE_2A_KEY, d);
  if (d.paragon === undefined) Save.preserve(PRE_2B_KEY, d);
  if (d.presets === undefined) Save.preserve(PRE_3_KEY, d);
  if (needsMigration3b(d)) backup3b(d, slot);
  if (needsMigration4(d)) backup4(d, slot);
  if (needsMigration6(d)) backup6(d, slot);
  if (needsMigration7b(d)) backup7b(d, slot);
  if (needsMigration9(d)) backup9(d, slot);
  if (needsMigrationT2(d)) backupT2(d, slot);
  if (needsMigrationT3b(d)) backupT3b(d, slot);
  if (needsMigrationT4(d)) backupT4(d, slot);
  try {
    initState(game, d.worldSeed, d.classId);
    game.savedAt = d.lastSavedAt || 0;
    game.heroUid = d.uid || legacyHeroUid(d);
    // Senza classe né nome: salvataggi precedenti lo Step 7A, quindi il Guerriero
    game.heroName = cleanName(d.name) || getClass(d.classId).name;
    game.gold = num(d.gold, 0);
    game.fragments = num(d.fragments, 0);
    game.kills = num(d.kills, 0);
    game.bossKills = num(d.bossKills, 0);
    game.nextUid = num(d.nextUid, game.nextUid, 1);
    game.inventory = (d.inventory || []).filter(isValidItem).map(normalizeItem);
    for (const { id } of ITEM_SLOTS) {
      game.equipped[id] = isValidItem(d.equipped?.[id]) ? normalizeItem(d.equipped[id]) : null;
    }
    game.quest = { index: num(d.quest?.index, 0), progress: num(d.quest?.progress, 0) };
    if (d.quest?.level) game.quest.level = num(d.quest.level, 1, 1);
    if (d.quest?.counts) game.quest.counts = Object.fromEntries(Object.entries(d.quest.counts).map(([k, v]) => [k, num(v, 0)]));
    Object.assign(game, sanitizeHeroExtras(d));
    game.discoveredPortals = sanitizePortals(d.discoveredPortals);
    game.relicSeen = Boolean(d.relicSeen);
    game.relicRolls = num(d.relicRolls, 0);
    game.auto.enabled = Boolean(d.auto);

    const h = game.hero;
    h.level = num(d.hero.level, 1, 1);
    h.xp = num(d.hero.xp, 0);
    h.x = Math.min(WORLD_SIZE, num(d.hero.x, h.x));
    h.y = Math.min(WORLD_SIZE, num(d.hero.y, h.y));
    game.paragon = sanitizeParagon(d.paragon);
    // Eroi oltre il livello massimo: l'XP in eccesso diventa Paragon
    for (; h.level > MAX_HERO_LEVEL; h.level--) h.xp += getXpForLevel(h.level - 1);
    if (needsMigration6(d)) migrate6(game, d);
    else {
      for (const [id, n] of Object.entries(d.dungeon.cleared)) {
        if (EXPEDITION_BY_ID[id] && num(n, 0) > 0) game.dungeonClears[id] = Math.floor(n);
      }
      game.dungeonRepeat = Boolean(d.dungeon.repeat);
    }
    applyXp(h, game.paragon);
    game.bestiary = sanitizeBestiary(d.bestiary, game.bossKills);
    game.enhance = sanitizeEnhance(d.enhance);
    game.talents = sanitizeTalents(d.talents, h.level, h.classId);
    for (const rarity of AUTO_SALVAGE_RARITIES) game.autoSalvage[rarity] = Boolean(d.autoSalvage?.[rarity]);
    game.equippedSkills = sanitizeLoadout(d.equippedSkills, game.hero.classId, game.talents);
    game.presets = sanitizePresets(d.presets);
    game.skillCombos = sanitizeCombos(d.skillCombos, game.hero.classId, game.talents, h.level);
    game.skillAutoCast = game.skillAutoCast.map((_, i) => d.skillAutoCast?.[i] === true);
    reconcileWithStash(game);
    reconcileWithEscrow(game);
    h.stats = null;
    refreshHeroStats(game);
    h.hp = Math.min(h.stats.maxHp, num(d.hero.hp, h.stats.maxHp, 1));
    h.mana = Math.min(h.stats.maxMana, num(d.hero.mana, h.stats.maxMana));
    game.camera = { x: h.x, y: h.y };
    if (isDifficultyUnlocked(profileOf(game), d.difficulty)) game.difficulty = d.difficulty;
    if (ZONES[d.currentZone] && d.currentZone !== game.currentZone) {
      game.currentZone = d.currentZone;
      loadZone(game);
    } else if (game.difficulty !== 'normal') initSpawns(game);
    if (needsMigration4(d)) migrate4(game);
    for (const item of (d.groundLoot || []).filter(isValidItem)) dropItem(game, h, normalizeItem(item), { spread: 40, silent: true });
    if (needsMigration3b(d)) migrate3b(game, d);
    if (needsMigration9(d)) migrate9(game, d);
    if (needsMigrationT2(d)) migrateT2(game);
    if (needsMigrationT3b(d)) {
      migrateT3b(game);
      refreshHeroStats(game);
    }
    if (needsMigrationT4(d)) migrateT4(game);
    refreshMilestones(game, { silent: true });
    fillBounties(game);
    repairUids(game);
    return d;
  } catch (e) {
    console.warn('Errore caricamento salvataggio:', e);
    return null;
  }
}
