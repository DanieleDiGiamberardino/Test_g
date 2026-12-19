import {
  EQUIP_SLOTS,
  SLOT_IDS,
  RARITIES,
  STAT_CONFIG,
  DRILL_LEVELS
} from '../data/equipment.js';

export class LootSystem {
  constructor(rng = null) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.equipped = {
      weapon: null,
      helmet: null,
      armor: null,
      core: null
    };
    this.drillLevel = 1;
    this.drillXp = 0;
    this.digCharges = 5; // Cariche iniziali per provare subito lo scavo
    this.pendingDrop = null;
    this._nextItemId = 1;
  }

  // Compatibile con qualsiasi RNG custom o fallback su Math.random
  _rand() {
    if (this.rng) {
      if (typeof this.rng.next === 'function') return this.rng.next();
      if (typeof this.rng.random === 'function') return this.rng.random();
    }
    return Math.random();
  }

  _rollRange(min, max) {
    return min + this._rand() * (max - min);
  }

  _getDrillConfig(level = this.drillLevel) {
    const idx = Math.min(Math.max(level - 1, 0), DRILL_LEVELS.length - 1);
    return DRILL_LEVELS[idx];
  }

  _rollRarityIndex() {
    const { weights } = this._getDrillConfig();
    const total = weights.reduce((sum, w) => sum + w, 0);
    let roll = this._rand() * total;
    for (let i = 0; i < weights.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return i;
    }
    return 0;
  }

  _computeStatValue(statKey, itemLevel, rarityMult, isSecondary = false) {
    const cfg = STAT_CONFIG[statKey];
    const variance = this._rollRange(0.9, 1.12);
    const secondaryFactor = isSecondary ? 0.65 : 1.0;
    const raw = (cfg.base + cfg.perLevel * (itemLevel - 1)) * rarityMult * secondaryFactor * variance;

    if (cfg.isPercent) {
      return Math.round(raw * 1000) / 1000; // es. 0.085 = 8.5%
    }
    return Math.max(1, Math.round(raw));
  }

  _computePower(stats) {
    let power = 0;
    for (const [key, val] of Object.entries(stats)) {
      const cfg = STAT_CONFIG[key];
      if (cfg) power += val * cfg.powerWeight;
    }
    return Math.round(power);
  }

  addDigCharges(amount = 1) {
    this.digCharges += amount;
  }

  canDig() {
    return this.digCharges > 0 && !this.pendingDrop;
  }

  /**
   * Esegue uno scavo consumando 1 carica.
   * Restituisce l'oggetto generato oppure null se non ci sono cariche / c'è già un drop pendente.
   */
  dig(heroLevel = 1) {
    if (!this.canDig()) return null;

    this.digCharges -= 1;

    const rarityIndex = this._rollRarityIndex();
    const rarity = RARITIES[rarityIndex];
    const slotId = SLOT_IDS[Math.floor(this._rand() * SLOT_IDS.length)];
    const slotCfg = EQUIP_SLOTS[slotId];

    // Livello item vicino a quello dell'eroe (+/- 1)
    const itemLevel = Math.max(1, heroLevel + Math.floor(this._rollRange(-1, 2)));
    const stats = {};

    stats[slotCfg.primaryStat] = this._computeStatValue(
      slotCfg.primaryStat,
      itemLevel,
      rarity.mult,
      false
    );

    if (rarity.hasSecondary && slotCfg.secondaryPool.length > 0) {
      const secKey = slotCfg.secondaryPool[Math.floor(this._rand() * slotCfg.secondaryPool.length)];
      stats[secKey] = (stats[secKey] || 0) + this._computeStatValue(
        secKey,
        itemLevel,
        rarity.mult,
        true
      );
    }

    const item = {
      id: `item_${this._nextItemId++}`,
      slot: slotId,
      name: slotCfg.names[Math.min(rarityIndex, slotCfg.names.length - 1)],
      rarityId: rarity.id,
      rarityName: rarity.name,
      color: rarity.color,
      level: itemLevel,
      stats,
      power: this._computePower(stats),
      sellGold: Math.round(rarity.sellGold * (1 + (itemLevel - 1) * 0.15)),
      drillXp: rarity.drillXp
    };

    this.pendingDrop = item;
    return item;
  }

  /**
   * Confronta un oggetto con quello attualmente equipaggiato nello stesso slot.
   */
  compareWithEquipped(item) {
    if (!item) return null;
    const current = this.equipped[item.slot];
    const currentPower = current ? current.power : 0;
    return {
      current,
      powerDelta: item.power - currentPower,
      isUpgrade: item.power > currentPower
    };
  }

  /**
   * Equipaggia il drop pendente e ricicla automaticamente il vecchio oggetto (se presente).
   */
  equipPending() {
    if (!this.pendingDrop) return null;

    const newItem = this.pendingDrop;
    const oldItem = this.equipped[newItem.slot];
    this.equipped[newItem.slot] = newItem;
    this.pendingDrop = null;

    let goldGained = 0;
    let xpGained = 0;
    let leveledUp = false;

    if (oldItem) {
      const res = this._grantRecycleRewards(oldItem);
      goldGained = res.goldGained;
      xpGained = res.xpGained;
      leveledUp = res.leveledUp;
    }

    return { equipped: newItem, recycled: oldItem, goldGained, xpGained, leveledUp };
  }

  /**
   * Ricicla il drop pendente in Oro + XP per la Trivella.
   */
  recyclePending() {
    if (!this.pendingDrop) return null;

    const item = this.pendingDrop;
    this.pendingDrop = null;
    const rewards = this._grantRecycleRewards(item);

    return { recycled: item, ...rewards };
  }

  _grantRecycleRewards(item) {
    const goldGained = item.sellGold;
    const xpGained = item.drillXp;
    let leveledUp = false;

    this.drillXp += xpGained;
    let cfg = this._getDrillConfig();

    while (cfg.xpToNext !== null && this.drillXp >= cfg.xpToNext) {
      this.drillXp -= cfg.xpToNext;
      this.drillLevel += 1;
      leveledUp = true;
      cfg = this._getDrillConfig();
    }

    return { goldGained, xpGained, leveledUp };
  }

  /**
   * Somma tutti i bonus degli oggetti equipaggiati.
   * Pronto da agganciare alle stat dell'eroe nello Step 2.
   */
  getTotalBonuses() {
    const totals = {
      attackDamage: 0,
      maxHp: 0,
      moveSpeed: 0,
      critChance: 0,
      attackSpeed: 0,
      lifesteal: 0,
      damageReduction: 0,
      hpRegen: 0,
      turretDamageBonus: 0,
      pickupRange: 0,
      totalPower: 0
    };

    for (const slotId of SLOT_IDS) {
      const item = this.equipped[slotId];
      if (!item) continue;
      totals.totalPower += item.power;
      for (const [statKey, val] of Object.entries(item.stats)) {
        if (statKey in totals) {
          totals[statKey] += val;
        }
      }
    }

    // Cap di sicurezza per evitare valori rotti in late-game
    totals.critChance = Math.min(0.85, totals.critChance);
    totals.damageReduction = Math.min(0.65, totals.damageReduction);
    totals.lifesteal = Math.min(0.35, totals.lifesteal);

    return totals;
  }

  getDrillProgress() {
    const cfg = this._getDrillConfig();
    return {
      level: this.drillLevel,
      xp: this.drillXp,
      xpToNext: cfg.xpToNext,
      isMax: cfg.xpToNext === null,
      weights: cfg.weights
    };
  }

  serialize() {
    return {
      equipped: this.equipped,
      drillLevel: this.drillLevel,
      drillXp: this.drillXp,
      digCharges: this.digCharges,
      nextItemId: this._nextItemId
    };
  }

  deserialize(data) {
    if (!data) return;
    this.equipped = { weapon: null, helmet: null, armor: null, core: null, ...data.equipped };
    this.drillLevel = data.drillLevel ?? 1;
    this.drillXp = data.drillXp ?? 0;
    this.digCharges = data.digCharges ?? 5;
    this._nextItemId = data.nextItemId ?? 1;
    this.pendingDrop = null;
  }
}