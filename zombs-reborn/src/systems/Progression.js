import { RELICS, RELIC_RARITIES, TRANSFORMATIONS } from '../data/relics.js';

export class Progression {
  constructor() {
    this.reset();
  }

  reset() {
    this.relics = [];
    this.rerolls = 0;
    this.lastUnlockedTransformations = [];
    this._cache = null;
  }

  serialize() {
    return { relics: [...this.relics], rerolls: this.rerolls };
  }

  load(data) {
    this.reset();
    if (!data || typeof data !== 'object') return;
    this.relics = Array.isArray(data.relics) ? data.relics.filter((id) => RELICS[id]) : [];
    this.rerolls = Math.max(0, Number(data.rerolls) || 0);
  }

  consumeReroll() {
    if (this.rerolls <= 0) return false;
    this.rerolls -= 1;
    return true;
  }

  hasRelic(relicId) {
    return this.relics.includes(relicId);
  }

  addRelic(relicId) {
    const def = RELICS[relicId];
    if (!def || this.hasRelic(relicId)) return false;
    const before = new Set(this.getActiveTransformations().map((t) => t.id));
    this.relics.push(relicId);
    if (def.mods?.grantRerolls) this.rerolls += def.mods.grantRerolls;
    this._cache = null;
    this.lastUnlockedTransformations = this.getActiveTransformations().filter((t) => !before.has(t.id));
    return true;
  }

  rollRelicDraft(count, rng) {
    const remaining = Object.values(RELICS).filter((r) => !this.hasRelic(r.id));
    const picked = [];
    while (picked.length < count && remaining.length > 0) {
      const chosen = rng.weightedPick(remaining, (r) => RELIC_RARITIES[r.rarity]?.weight ?? 5);
      picked.push(chosen);
      remaining.splice(remaining.indexOf(chosen), 1);
    }
    return picked;
  }

  getStats() { return this._ensureCache().stats; }
  getMods() { return this._ensureCache().mods; }
  getActiveTransformations() { return this._ensureCache().transformations; }

  _ensureCache() {
    if (this._cache) return this._cache;

    const tagCounts = {};
    for (const id of this.relics) {
      for (const tag of RELICS[id].tags || []) tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    }
    const transformations = Object.values(TRANSFORMATIONS).filter((tr) => (tagCounts[tr.tag] || 0) >= tr.required);

    const stats = { heroDmgMult: 1, heroAtkSpeedMult: 1, bonusHp: 0, cooldownMult: 1, goldDropMult: 1 };
    const mods = { vampHeal: 0, hpMult: 1, teslaChain: 0, explodeOnKillPct: 0, explodeRadiusAdd: 0 };

    // Prima i bonus additivi, poi i moltiplicatori: l'ordine di raccolta non conta
    const entries = [...this.relics.map((id) => RELICS[id]), ...transformations];
    let dmgAdd = 0;
    for (const { stats: s = {}, mods: m = {} } of entries) {
      dmgAdd += s.heroDmgAdd || 0;
      stats.heroDmgMult *= s.heroDmgMult || 1;
      stats.heroAtkSpeedMult *= s.heroAtkSpeedMult || 1;
      stats.cooldownMult *= s.cooldownMult || 1;
      stats.bonusHp += s.bonusHp || 0;
      stats.goldDropMult += s.goldDropAdd || 0;
      mods.hpMult *= m.hpMult || 1;
      mods.vampHeal += m.vampHeal || 0;
      mods.teslaChain += m.teslaChain || 0;
      mods.explodeOnKillPct += m.explodeOnKillPct || 0;
      mods.explodeRadiusAdd += m.explodeRadiusAdd || 0;
    }
    stats.heroDmgMult *= 1 + dmgAdd;

    this._cache = { stats, mods, transformations };
    return this._cache;
  }
}
