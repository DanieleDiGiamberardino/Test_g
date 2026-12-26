// Spedizione di squadra: l'ingresso e le ondate sono quelli del Solo, la fine e i premi sono per ciascuno
import {
  EXPEDITIONS, EXPEDITION_BY_ID, LEVEL_SYNC, NET,
} from '../data/config.js';
import { enterDungeon, resetHero, ABANDONED } from '../game/DungeonSystem.js';
import { grantRewards, victorySummary, defeatSummary } from '../game/DungeonRewards.js';
import { emitCombatEvent } from '../game/CombatEvents.js';
import { updateRunMetrics, createRunMetrics } from '../game/RunMetrics.js';
import { updateHazards, updatePoison, updateMobModifiers } from '../game/DungeonModifiers.js';
import { updateRooms, isDungeonWon } from '../game/DungeonRooms.js';
import { updateChests, updateShrine, grantChestSigils } from '../game/DungeonInteract.js';
import { isProtected } from '../game/InventorySystem.js';
import { dropItem } from '../game/LootSystem.js';
import { updateTelegraphs } from '../game/TelegraphSystem.js';
import { updateDebuffs } from '../game/BossDirector.js';
import { getZone } from '../game/ZoneSystem.js';
import { clearEffects } from '../game/Effects.js';
import { swapPop } from '../game/gameUtils.js';
import { chargesFor, isWiped } from './Revive.js';
import { reviveSurvival } from '../game/SurvivalSystem.js';

const spot = (at, i) => ({ x: at.x + (i - 1) * 40, y: at.y });

export function enterCoopDungeon(game, id) {
  const { party } = game;
  if (game.dungeon || !EXPEDITION_BY_ID[id]) return false;
  for (const m of party.members.values()) Object.assign(m, { metrics: createRunMetrics(), poison: null, corrosionTick: 1, down: null, reviving: null });
  for (const m of party.members.values()) m.entryHp = m.hero.hp / m.hero.stats.maxHp;
  const entered = party.runAs(party.leaderId, () => enterDungeon(game, id, { partySize: party.size }));
  if (!entered) return false;
  party.charges = chargesFor(party.size);
  // Il mondo di zona messo da parte appartiene a tutti
  game.dungeon.world.drops = [];
  game.dungeon.metrics = party.members.get(party.leaderId).metrics;
  let i = 0;
  for (const m of party.members.values()) {
    party.runAs(m.id, () => {
      resetHero(game, spot(game.dungeon.layout.entry, i));
      game.drops = [];
      game.dungeonSummary = null;
      game.sack = null;
      // Nelle spedizioni di squadra niente AFK
      game.auto.enabled = false;
    });
    i += 1;
  }
  party.lag.drop();
  return true;
}

export function leaveCoopDungeon(game) {
  const { party } = game;
  const { mobs, packs, nodes } = game.dungeon.world;
  Object.assign(game, { mobs, packs, nodes, dungeon: null });
  game.nodeGrid.rebuild(game.nodes);
  game.mobGrid.rebuild(game.mobs);
  clearEffects(game);
  party.lag.drop();
  let i = 0;
  for (const m of party.members.values()) {
    m.down = null;
    m.reviving = null;
    m.poison = null;
    party.runAs(m.id, () => {
      // Come in Solo: un pezzo di valore rimasto a terra torna col suo eroe
      const left = game.drops.filter((d) => d.kind === 'item' && isProtected(d.item)).map((d) => d.item);
      game.drops = [];
      resetHero(game, spot(getZone(game).village, i));
      for (const item of left) dropItem(game, game.hero, item, { spread: 40, silent: true });
    });
    i += 1;
  }
}

const summaryMessage = (game) => ({ ...game.dungeonSummary });

function reward(game, ctx, id, metrics, chestSigils) {
  const expedition = EXPEDITION_BY_ID[id];
  const level = game.party.rewardLevel(expedition.level);
  game.dungeonClears[id] = (game.dungeonClears[id] || 0) + 1;
  // Maestria Attiva: in squadra valgono anche Parata, Soak, Cleanse e Combo al posto delle interruzioni
  const teamwork = (metrics.combos || 0) + (metrics.cleanses || 0);
  const rewards = grantRewards(game, { ...expedition, level }, { ...metrics, interrupts: metrics.interrupts + teamwork });
  rewards.sigils = grantChestSigils(game, chestSigils);
  emitCombatEvent(game, 'expedition');
  victorySummary(game, id, metrics, rewards);
  // Il Mentore guadagna qualche Sigillo della Gilda in più
  if (ctx.sync?.mode === 'mentor') ctx.out.sigils = (ctx.out.sigils || 0) + LEVEL_SYNC.mentorSigils;
  ctx.out.summary = summaryMessage(game);
}

function win(game) {
  const { party } = game;
  const { id, chestSigils } = game.dungeon;
  const metrics = new Map([...party.members.values()].map((m) => [m.id, m.metrics]));
  // Chi è ancora a terra (non dissanguato) viene rialzato dalla vittoria: conserva metà Sopravvivenza
  for (const m of party.members.values()) if (m.down && !m.down.out) m.survival = reviveSurvival(m.survival);
  // Ogni premio si calcola con il Level Sync ancora attivo
  leaveCoopDungeon(game);
  party.each((ctx) => {
    ctx.out.events.push({ type: 'clear', id });
    reward(game, ctx, id, metrics.get(ctx.id), chestSigils);
  });
  const next = EXPEDITIONS[EXPEDITIONS.findIndex((e) => e.id === id) + 1];
  game.pushBanner('dawn', `${EXPEDITION_BY_ID[id].name.toUpperCase()} COMPLETATA`, next ? 'VITTORIA DI SQUADRA' : 'VITTORIA', '', null, 3200);
}

export function failCoopDungeon(game, reason) {
  const { party } = game;
  const { id } = game.dungeon;
  const metrics = new Map([...party.members.values()].map((m) => [m.id, m.metrics]));
  for (const m of party.members.values()) if (m.down) m.survival = 0;
  const lost = [...party.members.values()].some((m) => m.sack);
  leaveCoopDungeon(game);
  party.each((ctx) => {
    // Come in Solo: abbandonare non cura
    if (reason === ABANDONED) game.hero.hp = Math.max(1, Math.round(game.hero.stats.maxHp * (ctx.entryHp ?? 1)));
    defeatSummary(game, id, metrics.get(ctx.id), { reason, wasAfk: false });
    ctx.out.summary = summaryMessage(game);
    game.sack = null;
  });
  game.pushBanner('boss', `${EXPEDITION_BY_ID[id].name.toUpperCase()}: FALLITO`, reason, lost ? 'Bottino del sacco perduto' : 'Nessuna perdita', null, 3000);
}

export function updateCoopDungeon(game, dt) {
  const { party } = game;
  const d = game.dungeon;
  for (let i = game.mobs.length - 1; i >= 0; i--) if (game.mobs[i].dead) swapPop(game.mobs, i);
  if (isDungeonWon(game)) { win(game); return; }
  if (isWiped(game)) { failCoopDungeon(game, 'SQUADRA A TERRA'); return; }
  d.time -= dt;
  if (d.time <= 0) { failCoopDungeon(game, 'TEMPO SCADUTO'); return; }
  party.eachAlive(() => {
    updateRunMetrics(game, dt);
    updatePoison(game, dt);
    updateDebuffs(game, dt);
    updateShrine(game, dt);
    const ctx = party.current();
    if (game.time - ctx.idleSince >= NET.idle) ctx.metrics.active = Math.max(0, ctx.metrics.active - dt);
  });
  party.runAs(party.leaderId, () => {
    updateHazards(game, dt);
    updateMobModifiers(game, dt);
    updateTelegraphs(game, dt);
    if (!game.dungeon) return;
    updateRooms(game);
    updateChests(game);
  });
}
