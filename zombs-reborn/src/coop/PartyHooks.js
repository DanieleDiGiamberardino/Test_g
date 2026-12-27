// La squadra: elenco degli eroi, scambio del contesto attivo e risposta alle cuciture della simulazione
import { ENEMY_XP_GROWTH, LEVEL_SYNC, NET } from '../data/config.js';
import { setApplier } from '../game/partyHooks.js';
import { addThreat, healThreat, roleFactor } from './Aggro.js';
import { applySync } from './LevelSync.js';
import { onPartyCast, synergyBonus } from './Support.js';
import { LagComp, rewindTicks } from './LagComp.js';
import { knockDown } from './Revive.js';
import { onReward, onPartyEvent } from './CoopRewards.js';
import { moveParty } from './PartyTravel.js';
import { unlockPortal } from '../game/PortalSystem.js';
import { receiveAura, shareVoidHit } from './TeamBuffs.js';

export class Party {
  constructor(game) {
    this.game = game;
    this.members = new Map();
    this.activeId = null;
    this.leaderId = null;
    this.healer = null;
    this.lag = new LagComp();
    this.charges = 0;
    this.content = 0;
    // Effetti condivisi da mandare ai client col prossimo snapshot
    this.fx = [];
  }

  get size() { return this.members.size; }

  current() { return this.members.get(this.activeId) || null; }

  add(ctx) {
    this.members.set(ctx.id, ctx);
    this.leaderId ||= ctx.id;
  }

  // Esegue `fn` con i campi dell'eroe `id` su `game`
  runAs(id, fn) {
    const next = this.members.get(id);
    if (!next || id === this.activeId) return fn();
    const prevId = this.activeId;
    const prevContext = this.game.active;
    this.bind(next, id);
    try {
      return fn();
    } finally {
      this.bind(prevContext, prevId);
    }
  }

  // Veleno, corrosione e misure della spedizione sono di chi li subisce
  bind(ctx, id) {
    const { game } = this;
    this.tagFx();
    const d = game.dungeon;
    if (d) {
      const out = game.active;
      out.poison = d.poison;
      out.corrosionTick = d.corrosionTick;
      d.poison = ctx.poison;
      d.corrosionTick = ctx.corrosionTick;
      d.metrics = ctx.metrics;
    }
    game.active = ctx;
    this.activeId = id;
    setApplier(id);
  }

  // Gli effetti nati finora sono di chi era attivo (0 = di nessuno): i compagni possono attenuarli
  tagFx() {
    const by = this.hostile ? 0 : this.activeId ?? 0;
    const { game } = this;
    for (const list of [game.floatingTexts, game.rings, game.slashes, game.lightnings, game.impacts, game.fx]) for (const o of list) o.by ??= by;
  }

  each(fn) {
    for (const id of [...this.members.keys()]) this.runAs(id, () => fn(this.members.get(id)));
  }

  alive() {
    return [...this.members.values()].filter((m) => m.connected && !m.hero.dead);
  }

  eachAlive(fn) {
    for (const { id } of this.alive()) this.runAs(id, () => { if (!this.game.hero.dead) fn(); });
  }

  anyAlive(fn) {
    return this.alive().some((m) => this.runAs(m.id, fn));
  }

  anyNear(point, range) {
    return this.alive().some((m) => Math.hypot(m.hero.x - point.x, m.hero.y - point.y) < range);
  }

  // --- cuciture ---

  mayTravel() { return this.activeId === this.leaderId; }

  afterTravel(at, options) { moveParty(this, at, options); }

  // Un Portale scoperto da uno vale per tutti i presenti; il client lo scrive nel proprio salvataggio
  onPortal(id) {
    for (const ctx of this.members.values()) {
      if (!ctx.connected || ctx.discoveredPortals.includes(id)) continue;
      this.runAs(ctx.id, () => {
        if (unlockPortal(this.game, id)) ctx.out.events.push({ type: 'portal', id });
      });
    }
  }

  onDamage(mob, dealt) {
    const ctx = this.current();
    if (ctx) addThreat(mob, ctx.id, dealt * roleFactor(ctx));
  }

  onHeal(amount) {
    const id = this.healer || this.activeId;
    if (id && amount > 0) healThreat(this.game.mobs, id, amount);
  }

  onDown() {
    const ctx = this.current();
    if (ctx) knockDown(this.game, ctx);
  }

  onDefense(kind) {
    if (this.activeId) this.lag.defend(this.game, this.activeId, kind);
  }

  intercept(raw, source, options) {
    const ctx = this.current();
    return ctx ? this.lag.intercept(this.game, ctx, raw, source, options) : false;
  }

  // Secondi di attesa dei lanci interrompibili, sul collegamento più lento
  castGrace() {
    return Math.max(0, ...[...this.members.values()].map((m) => rewindTicks(m.lag))) / NET.tickRate;
  }

  onCast(def, variant, power) {
    if (this.activeId) onPartyCast(this.game, def, variant, power);
  }

  synergy(mob, state) {
    return this.activeId ? synergyBonus(this.game, mob, state) : 1;
  }

  onAura(area) { receiveAura(this.game, area); }

  onSetHit(mob) {
    if (this.activeId) shareVoidHit(this.game, mob);
  }

  syncStats(stats) {
    applySync(stats, this.current()?.sync);
  }

  combatLevel(enemyLevel) {
    const ctx = this.current();
    const level = this.game.hero.level;
    return ctx?.sync?.mode === 'sidekick' ? Math.max(level, enemyLevel - LEVEL_SYNC.maxDelta) : level;
  }

  rewardLevel(content) {
    return this.current()?.sync ? this.game.hero.level : content;
  }

  killXp(def) {
    return Math.max(1, Math.round(def.xp * ENEMY_XP_GROWTH ** (this.rewardLevel(def.level) - def.level)));
  }

  onXp(amount) { onReward(this.current(), 'xp', amount); }

  onItem(item, salvaged) { onReward(this.current(), 'item', { item: { ...item }, salvaged }); }

  onEvent(type, data) { onPartyEvent(this, type, data); }
}
