// Ciò che un eroe dà agli altri: aure a terra, potenziamenti di squadra, Set dell'Eclissi e del Vuoto
import { SUPPORT, SET_TUNING } from '../data/config.js';
import { receiveBuff, flushBuffs } from '../game/BuffSystem.js';
import { scaled } from '../game/skills/cast.js';
import { countVoidHit } from '../game/SetEffects.js';

// Potenziamenti a tempo che valgono anche per i compagni nel raggio
const fromEffect = (d, variant, power) => ({ duration: d.effect.duration, mods: scaled(d.effect.mods, power) });
const SHARED = {
  warcry: (d, variant, power) => ({ duration: d.duration, mods: { damagePct: (d.atkBuff + (variant.atkBuff || 0)) * power, atkSpeed: variant.atkSpeed || 0 } }),
  blessing: (d, variant, power) => ({ duration: d.duration, mods: { damagePct: d.atkBuff * power, atkSpeed: variant.atkSpeed || 0 } }),
  fervorhymn: fromEffect,
  chargeorder: fromEffect,
};

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const alliesOf = (party, self) => [...party.members.values()].filter((m) => m !== self && m.connected && !m.hero.dead);

// Chiamata dopo ogni skill riuscita, con il lanciatore come eroe attivo
export function shareCastBuffs(game, def, variant, power) {
  const { party } = game;
  const caster = party.current();
  const d = { ...def, ...variant.set };
  const gifts = [];
  if (SHARED[def.id]) gifts.push([def.id, SHARED[def.id](d, variant, power)]);
  if (caster.hero.stats.eclipse) {
    gifts.push(['eclipse', { duration: SET_TUNING.eclipse.duration, mods: { damagePct: SET_TUNING.eclipse.attack } }]);
  }
  if (!gifts.length) return;
  const reach = Math.max(SUPPORT.radius, d.radius || 0);
  for (const ally of alliesOf(party, caster)) {
    if (dist(ally.hero, caster.hero) > reach) continue;
    party.runAs(ally.id, () => {
      for (const [id, gift] of gifts) receiveBuff(game, id, caster.id, gift);
      flushBuffs(game);
    });
  }
}

// Un'aura a terra sull'eroe attivo
export function receiveAura(game, area) {
  receiveBuff(game, area.aura.id, area.owner, { duration: area.interval + 0.1, mods: area.aura.mods });
}

// Set del Vuoto: i colpi di chi non lo indossa avanzano il contatore di un solo portatore vicino
export function shareVoidHit(game, mob) {
  const { party } = game;
  const attacker = party.current();
  if (!attacker || attacker.hero.stats.voidBurst) return;
  const [wearer] = alliesOf(party, attacker)
    .filter((m) => m.hero.stats.voidBurst && dist(m.hero, attacker.hero) <= SUPPORT.radius)
    .sort((a, b) => b.hero.stats.attack - a.hero.stats.attack);
  if (wearer) party.runAs(wearer.id, () => countVoidHit(game, mob));
}
