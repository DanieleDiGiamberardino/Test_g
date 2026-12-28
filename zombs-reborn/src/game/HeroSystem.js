import { HERO, getClass } from '../data/config.js';
import { steerToward, resolveCollisions, isInVillage } from './WorldSystem.js';
import { getZone } from './ZoneSystem.js';
import { refreshMilestones } from './MilestoneSystem.js';
import { updateBasicAttack, attackReach } from './BasicAttack.js';
import { chargeImpact, updateSpin } from './SkillEffects.js';
import { dashImpact } from './skills/shapes.js';
import { resolveParry, updateParry } from './ParrySystem.js';
import { updateCharge } from './ChargedCast.js';
import { onDamaged, updateTalentTimers, guardFactor, onShieldedHit, onShieldEnd, onOverheal } from './TalentDefense.js';
import { refreshHeroStats } from './HeroStats.js';
import { absorbWithShield, reflectThorns, updateShield } from './CombatEffects.js';
import { clearOrder } from './InteractionSystem.js';
import { addFloatingText, addShake, spawnParticles } from './Effects.js';
import { spawnFx } from './VisualFx.js';
import { saveGame } from './SaveSystem.js';
import { applyXp } from './ParagonSystem.js';
import { onHeroHit } from './DungeonModifiers.js';
import { updateSetTimers } from './SetEffects.js';
import { defenseReduction, levelPenalty } from './DamageSystem.js';
import { obeliskNear } from './ObeliskSystem.js';
import { OBELISK } from '../data/variants.js';
import { applyBuff, flushBuffs, clearBuffs } from './BuffSystem.js';
import { formatNumber } from '../core/format.js';
import { isInvulnerable, updateDodge, updateDodgeCharges, createDodgeState } from './DodgeSystem.js';
import { combatLevel } from './partyHooks.js';
import { keyAxis, stepKeys } from './HeroMovement.js';
import { moveSpeed } from './MountSystem.js';
import { updateCombo } from './ComboChain.js';
import { routeStep, lineOfSight } from './DungeonLayout.js';
import { MOUNT } from '../data/mounts.js';

const KITE_SPEED = 0.7;

export { computeHeroStats, refreshHeroStats } from './HeroStats.js';

// Stato di combattimento temporaneo: si azzera a ingresso/uscita dungeon e alla morte
export const freshCombatState = () => ({
  dash: null, dodge: null, spin: null, parry: null, charge: null, absorbed: 0, empoweredCrit: false, shield: 0, shieldTime: 0,
  empowered: 0, sweep: false, counters: {}, procCd: {}, buffTimer: 0, buffPower: 0, buffVariant: null, buffExtended: 0,
  hunterStacks: 0, hunterTime: 0, eclipseTime: 0, voidHits: 0, kite: null, mount: null, mountLock: 0, brake: 0, combo: null, venom: null,
});

// `show: false` per la rigenerazione, che non produce numeri
export function healHero(game, amount, { show = true } = {}) {
  const hero = game.hero;
  if (hero.dead) return;
  const before = hero.hp;
  // I talenti di cura valgono sulle cure, non sulla rigenerazione
  if (show) amount *= 1 + (hero.stats.healPower || 0);
  hero.hp = Math.min(hero.stats.maxHp, hero.hp + amount);
  if (show) onOverheal(game, Math.round(before + amount - hero.hp));
  if (show) game.healPool = (game.healPool || 0) + hero.hp - before;
  if (show) game.party?.onHeal(hero.hp - before);
}

// `dodgeable: false` per i danni nel tempo, che gli i-frame non fermano
export function damageHero(game, raw, source = null, options = {}) {
  const { dodgeable = true, label = null, heavy = false } = options;
  const hero = game.hero;
  if (hero.dead) return;
  // Co-op: invulnerabilità al risveglio, disconnessi, e colpi in attesa della difesa in ritardo
  if (game.party?.intercept(raw, source, options)) return;
  // Veleno ed esplosioni non hanno una fonte: nel dungeon contano al suo livello
  const level = source?.def.level ?? (game.dungeon ? game.dungeon.level : hero.level);
  const own = combatLevel(game, level);
  const reduction = defenseReduction(hero.stats.defense, level);
  const weaken = source?.weaken?.time > 0 ? 1 - source.weaken.pct : 1;
  const empowered = source && !game.dungeon && obeliskNear(game, source) ? 1 + OBELISK.damageBonus : 1;
  let dmg = Math.max(1, Math.round(raw * empowered * weaken * levelPenalty(level, own).taken * (1 - reduction) * guardFactor(game)));
  if (dodgeable && isInvulnerable(game)) {
    if (game.dungeon) game.dungeon.metrics.avoided += dmg;
    return;
  }
  // La guardia ferma colpi e proiettili, non i danni nel tempo delle pozze (senza fonte e leggeri)
  // Un colpo diretto disarciona; i danni nel tempo no
  if (dodgeable && (source || heavy)) Object.assign(hero, { mount: null, mountLock: MOUNT.lock });
  if (hero.parry && dodgeable && (source || heavy)) dmg = resolveParry(game, dmg, source);
  game.lastHit = { label: label || source?.def.name || 'Effetto', damage: dmg };
  if (game.dungeon) game.dungeon.metrics[heavy ? 'heavy' : 'chip'] += dmg;
  const shielded = hero.shield > 0;
  const taken = absorbWithShield(game, dmg);
  if (shielded) {
    onShieldedHit(game, source);
    if (hero.shield <= 0) onShieldEnd(game);
  }
  hero.hp = Math.max(0, hero.hp - taken);
  hero.hitFlash = 1;
  hero.combatTimer = 4;
  game.sound.playPlayerHurt();
  addShake(game, 5);
  if (taken > 0) addFloatingText(game, hero.x, hero.y - 30, `-${formatNumber(taken)}`, '#f87171', 1, 'hurt');
  reflectThorns(game, source, dmg);
  // Élite Vampirico: ogni colpo a segno lo cura
  if (source?.def.healPct && !source.dead && taken > 0) source.hp = Math.min(source.maxHp, source.hp + source.maxHp * source.def.healPct);
  // Élite Gelo: ogni colpo a segno rallenta
  if (source?.def.chill && taken > 0) {
    applyBuff(game, 'chill', { duration: source.def.chill.duration, mods: { speedPct: source.def.chill.speed } });
    flushBuffs(game);
  }
  onHeroHit(game, source, raw);
  if (hero.hp <= 0) killHero(game);
  else onDamaged(game);
  options.onHit?.();
}

function killHero(game) {
  const hero = game.hero;
  hero.dead = true;
  hero.respawnTimer = HERO.respawnDelay;
  hero.moveTarget = null;
  hero.attackTarget = null;
  Object.assign(hero, freshCombatState());
  game.dodgeState = createDodgeState();
  clearBuffs(game);
  refreshHeroStats(game);
  clearOrder(game);
  spawnParticles(game, hero.x, hero.y, '#ef4444', 24);
  // In squadra non si muore: si va a terra
  if (game.party) {
    game.party.onDown();
    return;
  }
  game.survival = 0;
  // Nel dungeon la sconfitta la gestisce DungeonSystem
  if (game.dungeon) return;
  game.auto.defeats.push(game.time);
  game.pushBanner('boss', 'SEI CADUTO', 'RITORNO AL RIFUGIO', 'Nessuna perdita', null, 2400);
}

function respawn(game) {
  const hero = game.hero;
  hero.dead = false;
  const camp = getZone(game).village;
  hero.x = camp.x;
  hero.y = camp.y;
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
}

export function gainXp(game, amount) {
  const hero = game.hero;
  const gained = Math.round(amount * (1 + (hero.stats?.xpPct || 0)));
  game.party?.onXp(amount);
  const { levels, stars } = applyXp(hero, game.paragon, gained);
  if (stars > 0) {
    game.sound.playLevelUp();
    game.pushToast(`PARAGON ${game.paragon.level}`, `+${stars} Punto Stella`);
    saveGame(game);
  }
  if (levels === 0) return gained;

  refreshHeroStats(game);
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
  game.sound.playLevelUp();
  spawnParticles(game, hero.x, hero.y, '#38bdf8', 24);
  const unlocked = getClass(hero.classId).skills.find((s) => s.unlockLevel > hero.level - levels && s.unlockLevel <= hero.level);
  const barKey = unlocked ? game.equippedSkills.indexOf(unlocked.id) + 1 : 0;
  addFloatingText(game, hero.x, hero.y - 46, `LIVELLO ${hero.level}!`, '#38bdf8', 1.5, 'level');
  spawnFx(game, 'levelup', hero.x, hero.y);
  if (unlocked) game.pushBanner('chapter', 'NUOVA ABILITÀ', unlocked.name.toUpperCase(), barKey ? `Tasto ${barKey}` : 'Montala dal Libro Abilità', null, 3000);
  refreshMilestones(game);
  saveGame(game);
  return gained;
}

function updateTimers(game, dt) {
  const hero = game.hero;
  if (hero.hitFlash > 0) hero.hitFlash = Math.max(0, hero.hitFlash - dt * 5);
  if (hero.swingTimer > 0) hero.swingTimer = Math.max(0, hero.swingTimer - dt);
  if (hero.swingCooldown > 0) hero.swingCooldown -= dt;
  if (hero.combatTimer > 0) hero.combatTimer -= dt;
  if (hero.mountLock > 0) hero.mountLock -= dt;
  if (hero.brake > 0) hero.brake -= dt;
  for (const id of Object.keys(game.skillCd)) {
    if (game.skillCd[id] > 0) game.skillCd[id] = Math.max(0, game.skillCd[id] - dt);
  }
  if (hero.buffTimer > 0) {
    hero.buffTimer -= dt;
    if (hero.buffTimer <= 0) refreshHeroStats(game);
  }

  const s = hero.stats;
  hero.mana = Math.min(s.maxMana, hero.mana + s.manaRegen * dt);
  updateShield(game, dt);
  updateTalentTimers(game, dt);
  updateSetTimers(game, dt);
  updateSpin(game, dt);
  updateParry(game, dt);
  updateCharge(game, dt);
  if (isInVillage(game, hero.x, hero.y)) healHero(game, s.maxHp * HERO.villageRegenPct * dt, { show: false });
  else if (hero.combatTimer <= 0) healHero(game, s.maxHp * HERO.hpRegenPct * dt, { show: false });
}

function updateDash(game, dt) {
  const hero = game.hero;
  const dash = hero.dash;
  dash.time -= dt;
  hero.x += dash.vx * dt;
  hero.y += dash.vy * dt;
  resolveCollisions(game, hero);
  spawnParticles(game, hero.x, hero.y, '#7dd3fc', 1);
  if (dash.time <= 0) {
    hero.dash = null;
    if (dash.impact) dashImpact(game, dash.impact);
    else chargeImpact(game, dash);
    addShake(game, 6);
  }
}

// Nelle spedizioni si cammina per sale e corridoi, non in linea retta
function walkTo(game, to, dt) {
  const d = game.dungeon;
  const step = d ? routeStep(d.layout, d.open, game.hero, to, game.hero.radius) : to;
  steerToward(game, game.hero, step.x, step.y, moveSpeed(game), dt);
}

function moveHero(game, dt) {
  const hero = game.hero;
  const { x: mx, y: my } = keyAxis(game.keys);

  if (mx || my) {
    game.lastManualInput = game.time;
    clearOrder(game);
    hero.moveTarget = null;
    hero.attackTarget = null;
    stepKeys(game, hero, mx, my, dt);
    return true;
  }

  if (hero.kite) {
    steerToward(game, hero, hero.kite.x, hero.kite.y, moveSpeed(game) * KITE_SPEED, dt);
    return true;
  }

  const target = hero.attackTarget;
  if (target) {
    if (target.dead) { hero.attackTarget = null; return false; }
    const reach = attackReach(game, target);
    const d = game.dungeon;
    if (Math.hypot(target.x - hero.x, target.y - hero.y) > reach || (d && !lineOfSight(d.layout, d.open, hero, target))) {
      walkTo(game, target, dt);
      return true;
    }
    return false;
  }

  const point = hero.moveTarget;
  if (point) {
    if (Math.hypot(point.x - hero.x, point.y - hero.y) < 10) { hero.moveTarget = null; return false; }
    walkTo(game, point, dt);
    return true;
  }
  return false;
}

export function updateHero(game, dt) {
  const hero = game.hero;
  if (hero.dead) {
    hero.respawnTimer -= dt;
    if (hero.respawnTimer <= 0) respawn(game);
    return;
  }
  updateTimers(game, dt);
  updateDodgeCharges(game, dt);
  updateCombo(game, dt);
  // Durante la schivata niente passi né attacco base
  if (hero.dodge) {
    updateDodge(game, dt);
    return;
  }
  if (hero.dash) {
    updateDash(game, dt);
    return;
  }
  const moving = moveHero(game, dt);
  updateBasicAttack(game, moving);
}
