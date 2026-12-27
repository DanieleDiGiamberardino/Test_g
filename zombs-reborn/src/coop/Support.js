// Cure, scudi e purificazioni delle skill valgono anche per i compagni; Provocazione; Bonus Sinergia
import { SUPPORT, SYNERGY_BONUS, CLEANSABLE, getClass } from '../data/config.js';
import { healHero } from '../game/HeroSystem.js';
import { removeBuff, flushBuffs } from '../game/BuffSystem.js';
import { talentsOf } from '../game/TalentSystem.js';
import { addFloatingText, addRing } from '../game/Effects.js';
import { taunt } from './Aggro.js';
import { shareCastBuffs } from './TeamBuffs.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const share = (ctx) => ctx.hero.hp / ctx.hero.stats.maxHp;

export const isTaunt = (game, def) => def.id === 'taunt'
  || (def.id === 'warcry' && talentsOf(game, 'proc').some((t) => t.on === 'cast' && t.skill === 'warcry' && t.pull));

function shield(game, pct) {
  const { hero } = game;
  hero.shield = Math.max(hero.shield, Math.round(hero.stats.maxHp * pct));
  hero.shieldTime = Math.max(hero.shieldTime, 6);
}

function cleanse(game) {
  for (const debuff of CLEANSABLE) {
    if (game.buffs[debuff]) {
      game.party.current().metrics.cleanses = (game.party.current().metrics.cleanses || 0) + 1;
      removeBuff(game, debuff);
    }
  }
  if (game.dungeon) game.dungeon.poison = null;
  game.hero.venom = null;
  flushBuffs(game);
}

// Chiamata dopo ogni skill riuscita, con il lanciatore come eroe attivo
export function onPartyCast(game, def, variant, power) {
  const { party } = game;
  const caster = party.current();
  if (isTaunt(game, def)) taunt(game.mobs, caster.id, caster.hero);
  if (party.size < 2) return;
  shareCastBuffs(game, def, variant, power);
  const d = { ...def, ...variant.set };
  const healPct = (d.healPct || d.heal || 0) * power;
  // Una cura divisa nel tempo: il resto arriva dall'area che segue chi l'ha lanciata
  const direct = healPct * (1 - (d.over?.share || 0));
  const shieldPct = (d.shieldPct || d.shield || variant.shieldPct || 0) * power * (1 + (caster.hero.stats.supportPct || 0));
  if (!healPct && !shieldPct && !d.cleanse) return;
  const at = { x: caster.hero.x, y: caster.hero.y };
  const allies = [...party.members.values()].filter((m) => m !== caster && m.connected && !m.hero.dead);
  const reach = Math.max(SUPPORT.radius, d.radius || 0);
  // Smart-heal: l'alleato scelto, o quello con la quota di HP più bassa
  const near = allies.filter((m) => dist(m.hero, at) <= SUPPORT.smartRadius);
  const chosen = near.find((m) => m.id === caster.focusId) || near.sort((a, b) => share(a) - share(b))[0];
  party.healer = caster.id;
  for (const ally of allies) {
    const inArea = dist(ally.hero, at) <= reach;
    const smart = ally === chosen && healPct ? healPct * SUPPORT.smartShare : 0;
    if (!inArea && !smart) continue;
    party.runAs(ally.id, () => {
      const pct = (inArea ? direct : 0) + smart;
      if (pct) healHero(game, game.hero.stats.maxHp * pct);
      if (inArea && shieldPct) shield(game, shieldPct);
      if (inArea && d.cleanse) cleanse(game);
    });
  }
  party.healer = null;
  if (healPct) addRing(game, at.x, at.y, reach, '#4ade80', 0.4);
}

// Detonare l'innesco di un compagno: +15% e accredito a entrambi
export function synergyBonus(game, mob, state) {
  const { party } = game;
  const by = mob.stateBy?.[state];
  if (!by || by === party.activeId || !party.members.has(by)) return 1;
  const pair = [party.current(), party.members.get(by)];
  for (const ctx of pair) ctx.metrics.combos = (ctx.metrics.combos || 0) + 1;
  addFloatingText(game, mob.x, mob.y - mob.radius - 46, 'COMBO SQUADRA!', '#fde68a', 1.6, 'combo');
  party.fx.push(['combo', Math.round(mob.x), Math.round(mob.y), ...pair.map((c) => getClass(c.hero.classId).id)]);
  return 1 + SYNERGY_BONUS;
}
