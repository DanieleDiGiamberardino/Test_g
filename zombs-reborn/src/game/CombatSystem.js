import { GOLD_GROWTH, ASH_MARK, SET_TUNING, COMBOS, ZONE_FRAGMENTS } from '../data/config.js';
import { MAX_ENTITY_PAD, angleDiff } from './gameUtils.js';
import { addDecal, addFloatingText, addRing, addShake, spawnParticles } from './Effects.js';
import { gainXp, healHero } from './HeroSystem.js';
import { dropRelic, getRelicEffects } from './RelicSystem.js';
import { grantDragonSigils } from './DragonRewards.js';
import { provokePack } from './MobAI.js';
import { dropLoot } from './LootSystem.js';
import { applyBleed, applyStun } from './CombatEffects.js';
import { rollHit, levelPenalty, defenseReduction } from './DamageSystem.js';
import { targetModifiers, onHit, onKill } from './TalentEffects.js';
import { getLifesteal } from './TalentDefense.js';
import { registerKill } from './BestiarySystem.js';
import { onDungeonKill } from './DungeonModifiers.js';
import { spawnFx } from './VisualFx.js';
import { onSetHit, onSetKill } from './SetEffects.js';
import { onPowerHit, powerHitBonus } from './LegendaryPowers.js';
import { onComboHit } from './ComboSystem.js';
import { formatNumber } from '../core/format.js';
import { damageFactor, onHeroStrike } from './StaggerSystem.js';
import { pushCurrency } from './LootFeedSystem.js';
import { riderModifiers, afflict } from './skills/riders.js';
import { addBlast, addDeathPool } from './MobAttacks.js';
import { withFragmentBonus } from './InventorySystem.js';
import { destroyObelisk } from './ObeliskSystem.js';
import { recordHit } from './DpsMeter.js';
import { findDummy } from './DummySystem.js';
import { isRanged } from './BasicAttack.js';
import { isInVillage } from './WorldSystem.js';
import { emitCombatEvent } from './CombatEvents.js';
import { eachPresent, combatLevel, rewardLevel } from './partyHooks.js';
import { survivalBonuses, gainSurvival } from './SurvivalSystem.js';
import { vfxLife } from '../data/vfx.js';

export function forEachMobInRadius(game, x, y, radius, callback) {
  game.mobGrid.forEachNear(x, y, radius + MAX_ENTITY_PAD, (m) => {
    if (m.dead) return;
    const maxD = radius + m.radius;
    if ((m.x - x) ** 2 + (m.y - y) ** 2 <= maxD * maxD) callback(m);
  });
}

export function damageMob(game, m, dmg, { isCrit = false, silent = false, depth = 0, color = '#f8fafc', kind = 'normal' } = {}) {
  if (m.dead) return 0;
  // La Frantumazione incrina la Difesa; Marchio del Set e Breccia valgono lo stesso +20%, una volta sola
  const defense = m.def.defense * (m.sunder > 0 ? 1 - COMBOS.shatter.sunder.amount : 1);
  const level = combatLevel(game, m.def.level);
  const armor = defense ? 1 - defenseReduction(defense, level) : 1;
  const marked = m.mark > 0 || m.breach > 0 ? 1 + SET_TUNING.mark.bonus : 1;
  dmg = Math.max(1, Math.round(dmg * marked * armor * levelPenalty(m.def.level, level).dealt * damageFactor(game, m)));
  const dealt = Math.min(dmg, m.hp);
  // Il Manichino misura e non perde vita
  if (m.def.dummy) recordHit(game.meter, game.time, dmg, game.meterSource || 'other');
  else m.hp -= dmg;
  game.party?.onDamage(m, dealt);
  m.hitFlash = 1;
  provokePack(game, m);
  // Una zona colpisce di continuo: anche i suoi critici restano numeri piccoli, il disegno li somma
  const style = game.zoneTick ? 'zone' : isCrit ? 'crit' : kind;
  addFloatingText(game, m.x, m.y - m.radius - 6, isCrit ? `${formatNumber(dmg)}!` : formatNumber(dmg), isCrit ? '#fb923c' : color, isCrit ? 1.1 : 0.95, style);
  if (isCrit) spawnFx(game, 'crit', m.x, m.y);
  if (!silent) {
    game.sound.playHitMob();
    spawnParticles(game, m.x, m.y, '#dc2626', 4);
  }
  if (m.hp <= 0) killMob(game, m, depth);
  return dealt;
}

function dropGold(game, m) {
  const [lo, hi] = m.def.gold;
  const { goldPct, afkGoldPct } = game.hero.stats;
  const bonus = 1 + goldPct + (game.auto.enabled ? afkGoldPct : 0);
  const levelMult = GOLD_GROWTH ** (rewardLevel(game, m.def.level) - 1);
  const gold = Math.round((lo + Math.random() * (hi - lo)) * levelMult * (1 + getRelicEffects(game).goldDrop) * bonus * (1 + survivalBonuses(game.survival).gold));
  game.gold += gold;
  pushCurrency(game, 'gold', gold);
  addFloatingText(game, m.x, m.y + 6, `+${formatNumber(gold)}G`, '#facc15', 0.95, 'gold');
}

function zoneCoins(game, m) {
  const { def } = m;
  dropGold(game, m);
  const zone = def.isBoss ? ZONE_FRAGMENTS.boss : def.elite ? ZONE_FRAGMENTS.elite : 0;
  const base = def.fragments || zone;
  if (!base) return;
  const fragments = withFragmentBonus(game, base);
  game.fragments += fragments;
  pushCurrency(game, 'fragments', fragments);
  addFloatingText(game, m.x, m.y - 18, `+${formatNumber(fragments)}◆`, '#c084fc');
}

function killMob(game, m, depth) {
  const { def } = m;
  const relic = getRelicEffects(game);
  m.dead = true;
  if (def.obelisk) {
    destroyObelisk(game, m);
    eachPresent(game, () => gainSurvival(game, def));
    return;
  }
  eachPresent(game, () => { game.kills += 1; });
  addDecal(game, m.x, m.y, def.isBoss ? 30 : 12 + Math.random() * 5);
  spawnParticles(game, m.x, m.y, def.color, def.isBoss ? 32 : 10);
  spawnFx(game, 'kill', m.x, m.y, def.accent);

  // Nel dungeon niente oro, loot, quest o reliquie: le ricompense arrivano alla vittoria
  if (game.dungeon) onDungeonKill(game, m);
  else {
    // Gli Eventi di Zona pagano solo alla fine
    if (!def.event) eachPresent(game, () => zoneCoins(game, m));
    if (def.blast) addBlast(game, m);
  }
  if (def.deathPool) addDeathPool(game, m);

  if (relic.vampHealPct > 0) healHero(game, game.hero.stats.maxHp * relic.vampHealPct);
  const { manaOnKill, maxMana } = game.hero.stats;
  game.hero.mana = Math.min(maxMana, game.hero.mana + manaOnKill);
  eachPresent(game, () => registerKill(game, def.id));
  onKill(game, m, depth);
  eachPresent(game, () => gainXp(game, (game.party ? game.party.killXp(def) : def.xp) * (1 + survivalBonuses(game.survival).xp)));
  onSetKill(game, m);
  eachPresent(game, () => {
    if (!game.dungeon && !def.event) {
      dropLoot(game, m);
      if (def.isBoss || def.elite) dropRelic(game, m);
      grantDragonSigils(game, def);
    }
    emitCombatEvent(game, 'kill', { mob: m });
    // Dopo i premi: questa uccisione vale dal colpo successivo
    gainSurvival(game, def);
  });

  if (def.isBoss) {
    addShake(game, 16);
    game.sound.playUpgrade();
    if (!game.dungeon) eachPresent(game, () => { game.bossKills += 1; });
  }

  if (relic.explodeOnKillPct > 0 && depth < 3) {
    const radius = 82;
    const blast = Math.max(8, Math.round(m.maxHp * relic.explodeOnKillPct));
    addRing(game, m.x, m.y, radius, '#fb923c');
    if (depth === 0) game.sound.playExplosion();
    forEachMobInRadius(game, m.x, m.y, radius, (o) => damageMob(game, o, blast, { silent: true, depth: depth + 1 }));
  }
}

export function teslaChain(game, source, baseDmg, jumps) {
  const hit = new Set([source]);
  let cur = source;
  const jumpDmg = Math.max(4, Math.round(baseDmg * 0.55));
  for (let j = 0; j < jumps; j++) {
    let next = null;
    let best = 165 * 165;
    forEachMobInRadius(game, cur.x, cur.y, 165, (m) => {
      const d = (m.x - cur.x) ** 2 + (m.y - cur.y) ** 2;
      if (!hit.has(m) && d < best) { best = d; next = m; }
    });
    if (!next) break;
    hit.add(next);
    game.lightnings.push({ x1: cur.x, y1: cur.y, x2: next.x, y2: next.y, life: 0.16, maxLife: 0.16 });
    damageMob(game, next, jumpDmg, { silent: true });
    cur = next;
  }
}

// L'AFK ignora il Manichino. Accanto a lui le classi a distanza sparano dal villaggio, ma solo a lui
function canStrike(game, m) {
  if (m.def.dummy) return !game.auto.enabled;
  return !(findDummy(game) && isRanged(game) && !game.dungeon && isInVillage(game, game.hero.x, game.hero.y));
}

// Colpo diretto dell'eroe: bucket del danno, rubavita, sanguinamento e talenti passano da qui
export function hitMob(game, m, mult, { bleed = 0, forceCrit = false, situational = 1, bonus: extra = 0, mark = false, skill = false, skillId = null, states = null, stun = 0, echo = false, rider = null } = {}) {
  if (m.dead || !canStrike(game, m)) return;
  const { stats } = game.hero;
  const target = targetModifiers(game, m, skillId);
  const bonus = extra + target.bonus + powerHitBonus(game, m, skillId) + (m.def.isBoss ? stats.bossDamage : 0) + (m.def.elite ? stats.eliteDamage : 0) + (game.dungeon ? stats.dungeonDamage : 0);
  const critBonus = m.ash > 0 ? ASH_MARK.crit : 0;
  const own = rider ? riderModifiers(game, m, rider) : { bonus: 0, situational: 1 };
  // Passo d'Ombra: il primo colpo dopo la parata è critico
  const empowered = game.hero.empoweredCrit;
  if (empowered) game.hero.empoweredCrit = false;
  const roll = rollHit(stats, {
    mult, bonus: bonus + own.bonus, forceCrit: forceCrit || empowered, critBonus, situational: situational * target.situational * own.situational,
  });
  const { isCrit } = roll;
  const dmg = isCrit && m.hunted?.time > 0 ? roll.dmg * (1 + m.hunted.pct) : roll.dmg;
  const bleeding = Boolean(m.bleed);
  // Prima del danno: un colpo di grazia interrompe e riempie comunque la barra
  onHeroStrike(game, m, skillId);
  if (bleed) applyBleed(m, bleed);
  game.meterSource = skillId || 'basic';
  const dealt = damageMob(game, m, dmg, { isCrit });
  game.meterSource = null;
  if (mark) m.ash = ASH_MARK.duration;
  if (stun) applyStun(m, stun);
  const lifesteal = getLifesteal(game);
  if (lifesteal > 0) healHero(game, dealt * lifesteal);
  onHit(game, m, { isCrit, dealt, bleeding, echo });
  onSetHit(game, m, { isCrit, skill });
  onComboHit(game, m, skillId, states);
  // Dopo le combo, come i rider: la skill non detona lo stato che lascia
  onPowerHit(game, m, skillId);
  // Dopo le combo: la skill non detona gli stati che lascia lei stessa
  if (rider) afflict(game, m, rider, { dealt, bleeding });
}

// Colpo ad arco davanti all'eroe. Ritorna il numero di nemici colpiti.
export function arcAttack(game, { range, arc, mult, color, vfx, ...hit }) {
  const hero = game.hero;
  const own = vfxLife(vfx);
  game.slashes.push({ x: hero.x, y: hero.y, angle: hero.angle, radius: range, arc, color, life: own || 0.16, maxLife: own || 0.16, ...(own ? { vfx } : {}) });
  const targets = [];
  forEachMobInRadius(game, hero.x, hero.y, range, (m) => {
    const a = Math.atan2(m.y - hero.y, m.x - hero.x);
    if (Math.abs(angleDiff(a, hero.angle)) <= arc / 2) targets.push(m);
  });
  for (const m of targets) hitMob(game, m, mult, hit);
  const jumps = getRelicEffects(game).teslaChain;
  if (jumps > 0 && targets.length > 0) teslaChain(game, targets[0], rollHit(hero.stats, { mult }).dmg, jumps);
  return targets.length;
}

export function areaAttack(game, x, y, radius, mult, hit) {
  forEachMobInRadius(game, x, y, radius, (m) => hitMob(game, m, mult, hit));
}
