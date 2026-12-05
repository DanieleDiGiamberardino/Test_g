import { SKILLS } from '../data/skills.js';
import { RELICS } from '../data/relics.js';

export class Progression {
  constructor() {
    this.reset();
  }

  reset() {
    this.skillPoints = 0;
    this.skills = {};
    this.relics = [];
  }

  serialize() {
    return {
      skillPoints: this.skillPoints,
      skills: { ...this.skills },
      relics: [...this.relics],
    };
  }

  load(data, fallbackHeroLevel = 1) {
    this.reset();
    if (data && typeof data === 'object') {
      this.skillPoints = Math.max(0, Number(data.skillPoints || 0));
      this.skills = { ...(data.skills || {}) };
      this.relics = Array.isArray(data.relics) ? data.relics.filter((id) => RELICS[id]) : [];
    } else if (fallbackHeroLevel > 1) {
      // Grant retroactive skill points for existing saves
      this.skillPoints = fallbackHeroLevel - 1;
    }
  }

  addSkillPoints(n = 1) {
    this.skillPoints += n;
  }

  getRank(skillId) {
    return this.skills[skillId] || 0;
  }

  canUpgradeSkill(skillId) {
    const def = SKILLS[skillId];
    if (!def) return false;
    return this.skillPoints > 0 && this.getRank(skillId) < def.maxRank;
  }

  upgradeSkill(skillId) {
    if (!this.canUpgradeSkill(skillId)) return null;
    this.skillPoints -= 1;
    this.skills[skillId] = this.getRank(skillId) + 1;
    return { skill: SKILLS[skillId], rank: this.skills[skillId] };
  }

  hasRelic(relicId) {
    return this.relics.includes(relicId);
  }

  addRelic(relicId) {
    if (!RELICS[relicId] || this.hasRelic(relicId)) return false;
    this.relics.push(relicId);
    if (relicId === 'scholar') this.skillPoints += 1;
    return true;
  }

  rollRelicDraft(count = 3) {
    const pool = Object.values(RELICS).filter((r) => !this.hasRelic(r.id));
    if (pool.length === 0) return [];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  // --- STAT MULTIPLIERS ---
  getHeroDmgMult() {
    let m = 1 + this.getRank('w_might') * SKILLS.w_might.perRank;
    if (this.hasRelic('heavy_shells')) m += 0.28;
    return m;
  }

  getBonusHp() {
    return this.getRank('w_vitality') * SKILLS.w_vitality.perRank + (this.hasRelic('titan_heart') ? 80 : 0);
  }

  getMoveSpeedMult() {
    return 1 + this.getRank('w_swift') * SKILLS.w_swift.perRank;
  }

  getCooldownMult() {
    let m = 1 - this.getRank('w_swift') * 0.08;
    if (this.hasRelic('adrenaline')) m *= 0.75;
    return Math.max(0.4, m);
  }

  getTurretDmgMult() {
    let m = 1 + this.getRank('a_firepower') * SKILLS.a_firepower.perRank;
    if (this.hasRelic('heavy_shells')) m += 0.28;
    return m;
  }

  getTurretSpeedMult() {
    let m = 1 + this.getRank('a_reload') * SKILLS.a_reload.perRank;
    if (this.hasRelic('overclock')) m += 0.20;
    return m;
  }

  getRepairCostMult() {
    let m = 1 - this.getRank('a_masonry') * SKILLS.a_masonry.perRank;
    if (this.hasRelic('artisan')) m *= 0.6;
    return Math.max(0.25, m);
  }

  getHarvestMult() {
    return 1 + this.getRank('e_harvest') * SKILLS.e_harvest.perRank;
  }

  getEcoMult() {
    let m = 1 + this.getRank('e_industry') * SKILLS.e_industry.perRank;
    if (this.hasRelic('artisan')) m += 0.25;
    return m;
  }

  getGoldDropMult() {
    let m = 1 + this.getRank('e_greed') * SKILLS.e_greed.perRank;
    if (this.hasRelic('midas')) m += 0.30;
    return m;
  }

  getXpMult() {
    let m = 1 + this.getRank('e_greed') * SKILLS.e_greed.perRank;
    if (this.hasRelic('scholar')) m += 0.35;
    return m;
  }

  getThornsPct() {
    return this.hasRelic('thorns') ? 0.35 : 0;
  }
}