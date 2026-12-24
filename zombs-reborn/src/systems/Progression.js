import { RELICS, RELIC_RARITIES, TRANSFORMATIONS } from '../data/relics.js';

export class Progression {
  constructor() {
    this.reset();
  }

  reset() {
    this.relics = [];
    this.archetypeId = 'survivor';
    this.rerolls = 0;
    this.lastUnlockedTransformations = [];
    this._dirty = true;
    this._cache = null;
  }

  _invalidate() {
    this._dirty = true;
  }

  serialize() {
    return {
      relics: [...this.relics],
      archetypeId: this.archetypeId,
      rerolls: this.rerolls,
    };
  }

  load(data) {
    this.reset();
    if (data && typeof data === 'object') {
      this.relics = Array.isArray(data.relics) ? data.relics.filter((id) => RELICS[id]) : [];
      this.archetypeId = data.archetypeId || 'survivor';
      this.rerolls = Math.max(0, Number(data.rerolls || 0));
    }
    this._invalidate();
  }

  addRerolls(n = 1) {
    this.rerolls = Math.max(0, this.rerolls + n);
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

    const beforeTransforms = new Set(this.getActiveTransformations().map((t) => t.id));
    this.relics.push(relicId);

    if (def.mods?.grantRerolls) {
      this.rerolls += def.mods.grantRerolls;
    }

    this._invalidate();
    const afterTransforms = this.getActiveTransformations();
    this.lastUnlockedTransformations = afterTransforms.filter((t) => !beforeTransforms.has(t.id));
    return true;
  }

  rollRelicDraft(count = 3, { rng = null, pool = null, unlockedSet = null } = {}) {
    const candidates = Object.values(RELICS).filter((r) => {
      if (this.hasRelic(r.id)) return false;
      if (pool && Array.isArray(r.pools) && !r.pools.includes(pool)) return false;
      if (unlockedSet && r.unlockable && !unlockedSet.has(r.id)) return false;
      return true;
    });

    if (candidates.length === 0) return [];
    const picked = [];
    const remaining = [...candidates];
    const getWeight = (r) => RELIC_RARITIES[r.rarity]?.weight ?? 5;

    while (picked.length < count && remaining.length > 0) {
      let chosen;
      if (rng && typeof rng.weightedPick === 'function') {
        chosen = rng.weightedPick(remaining, getWeight);
      } else {
        let total = 0;
        for (const r of remaining) total += getWeight(r);
        let roll = Math.random() * total;
        chosen = remaining[remaining.length - 1];
        for (const r of remaining) {
          roll -= getWeight(r);
          if (roll <= 0) { chosen = r; break; }
        }
      }
      picked.push(chosen);
      const idx = remaining.indexOf(chosen);
      if (idx >= 0) remaining.splice(idx, 1);
    }
    return picked;
  }

  _ensureCache() {
    if (!this._dirty && this._cache) return this._cache;

    const tagCounts = {};
    for (const id of this.relics) {
      const def = RELICS[id];
      if (!def || !def.tags) continue;
      for (const tag of def.tags) {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      }
    }

    const activeTransformations = Object.values(TRANSFORMATIONS).filter(
      (tr) => (tagCounts[tr.tag] || 0) >= tr.required
    );

    const stats = {
      heroDmgMult: 1,
      heroAtkSpeedMult: 1,
      bonusHp: 0,
      moveSpeedMult: 1,
      cooldownMult: 1,
      turretDmgMult: 1,
      turretSpeedMult: 1,
      repairCostMult: 1,
      harvestMult: 1,
      ecoMult: 1,
      goldDropMult: 1,
      xpMult: 1,
    };

    const mods = {
      thornsPct: 0,
      vampHeal: 0,
      dayRegenMult: 1,
      hpMult: 1,
      pierce: 0,
      bounce: 0,
      split: 0,
      clusterSplit: 0,
      homing: 0,
      teslaChain: 0,
      solarHalo: 0,
      projSizeMult: 1,
      projKnockback: 0,
      explodeOnKillPct: 0,
      explodeRadiusAdd: 0,
      turretAutoRepair: 0,
      bloodAura: false,
      goldHealChance: 0,
      waspOnKill: 0,
      orbitals: 0,
      wallBloodVeins: 0,
      tarOnKill: false,
      anvilOverclock: false,
      glitterBombs: false,
      freeManualRepair: false,
      manualRepairMult: 1,
      midasSlowBonus: false,
      dawnReroll: 0,
    };

    const applyEntry = (entry) => {
      const s = entry.stats || {};
      if (s.heroDmgAdd) stats.heroDmgMult += s.heroDmgAdd;
      if (s.heroDmgMult) stats.heroDmgMult *= s.heroDmgMult;
      if (s.heroAtkSpeedMult) stats.heroAtkSpeedMult *= s.heroAtkSpeedMult;
      if (s.bonusHp) stats.bonusHp += s.bonusHp;
      if (s.moveSpeedAdd) stats.moveSpeedMult += s.moveSpeedAdd;
      if (s.cooldownMult) stats.cooldownMult *= s.cooldownMult;
      if (s.turretDmgAdd) stats.turretDmgMult += s.turretDmgAdd;
      if (s.turretDmgMult) stats.turretDmgMult *= s.turretDmgMult;
      if (s.turretSpeedAdd) stats.turretSpeedMult += s.turretSpeedAdd;
      if (s.turretSpeedMult) stats.turretSpeedMult *= s.turretSpeedMult;
      if (s.repairCostMult) stats.repairCostMult *= s.repairCostMult;
      if (s.harvestAdd) stats.harvestMult += s.harvestAdd;
      if (s.ecoAdd) stats.ecoMult += s.ecoAdd;
      if (s.goldDropAdd) stats.goldDropMult += s.goldDropAdd;
      if (s.xpAdd) stats.xpMult += s.xpAdd;

      const m = entry.mods || {};
      if (m.thornsPct) mods.thornsPct += m.thornsPct;
      if (m.vampHeal) mods.vampHeal += m.vampHeal;
      if (typeof m.dayRegenMult === 'number') mods.dayRegenMult *= m.dayRegenMult;
      if (m.hpMult) mods.hpMult *= m.hpMult;
      if (m.pierce) mods.pierce += m.pierce;
      if (m.bounce) mods.bounce += m.bounce;
      if (m.split) mods.split += m.split;
      if (m.clusterSplit) mods.clusterSplit = Math.max(mods.clusterSplit, m.clusterSplit);
      if (m.homing) mods.homing = Math.min(1, mods.homing + m.homing);
      if (m.teslaChain) mods.teslaChain += m.teslaChain;
      if (m.solarHalo) mods.solarHalo += m.solarHalo;
      if (m.projSizeMult) mods.projSizeMult *= m.projSizeMult;
      if (m.projKnockback) mods.projKnockback += m.projKnockback;
      if (m.explodeOnKillPct) mods.explodeOnKillPct += m.explodeOnKillPct;
      if (m.explodeRadiusAdd) mods.explodeRadiusAdd += m.explodeRadiusAdd;
      if (m.turretAutoRepair) mods.turretAutoRepair += m.turretAutoRepair;
      if (m.bloodAura) mods.bloodAura = true;
      if (m.goldHealChance) mods.goldHealChance = Math.min(0.75, mods.goldHealChance + m.goldHealChance);
      if (m.waspOnKill) mods.waspOnKill += m.waspOnKill;
      if (m.orbitals) mods.orbitals = Math.min(4, mods.orbitals + m.orbitals);
      if (m.wallBloodVeins) mods.wallBloodVeins = Math.max(mods.wallBloodVeins, m.wallBloodVeins);
      if (m.tarOnKill) mods.tarOnKill = true;
      if (m.anvilOverclock) mods.anvilOverclock = true;
      if (m.glitterBombs) mods.glitterBombs = true;
      if (m.freeManualRepair) mods.freeManualRepair = true;
      if (m.manualRepairMult) mods.manualRepairMult *= m.manualRepairMult;
      if (m.midasSlowBonus) mods.midasSlowBonus = true;
      if (m.dawnReroll) mods.dawnReroll += m.dawnReroll;
    };

    for (const id of this.relics) {
      if (RELICS[id]) applyEntry(RELICS[id]);
    }
    for (const tr of activeTransformations) {
      applyEntry(tr);
    }

    stats.cooldownMult = Math.max(0.35, stats.cooldownMult);
    stats.repairCostMult = Math.max(0.25, stats.repairCostMult);
    stats.turretSpeedMult = Math.max(0.4, stats.turretSpeedMult);
    stats.heroAtkSpeedMult = Math.max(0.45, stats.heroAtkSpeedMult);
    mods.hpMult = Math.max(0.25, mods.hpMult);

    this._cache = { stats, mods, tagCounts, activeTransformations };
    this._dirty = false;
    return this._cache;
  }

  getTagCounts() { return this._ensureCache().tagCounts; }
  getActiveTransformations() { return this._ensureCache().activeTransformations; }
  hasTransformation(id) { return this.getActiveTransformations().some((t) => t.id === id); }
  getMods() { return this._ensureCache().mods; }

  getHeroDmgMult()      { return this._ensureCache().stats.heroDmgMult; }
  getHeroAtkSpeedMult() { return this._ensureCache().stats.heroAtkSpeedMult; }
  getBonusHp()          { return this._ensureCache().stats.bonusHp; }
  getMoveSpeedMult()    { return this._ensureCache().stats.moveSpeedMult; }
  getCooldownMult()     { return this._ensureCache().stats.cooldownMult; }
  getTurretDmgMult()    { return this._ensureCache().stats.turretDmgMult; }
  getTurretSpeedMult()  { return this._ensureCache().stats.turretSpeedMult; }
  getRepairCostMult()   { return this._ensureCache().stats.repairCostMult; }
  getHarvestMult()      { return this._ensureCache().stats.harvestMult; }
  getEcoMult()          { return this._ensureCache().stats.ecoMult; }
  getGoldDropMult()     { return this._ensureCache().stats.goldDropMult; }
  getXpMult()           { return this._ensureCache().stats.xpMult; }
  getThornsPct()        { return this._ensureCache().mods.thornsPct; }
  getVampHeal()         { return this._ensureCache().mods.vampHeal; }
  getDayRegenMult()     { return this._ensureCache().mods.dayRegenMult; }
}