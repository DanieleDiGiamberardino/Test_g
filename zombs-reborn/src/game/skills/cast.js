// Esecutore delle skill descritte dai dati: forma (shapes.js), poi gli effetti sull'eroe
import { SHAPES } from './shapes.js';
import { startParry } from '../ParrySystem.js';
import { healHero } from '../HeroSystem.js';
import { applyBuff } from '../BuffSystem.js';
import { cutCooldowns } from '../TalentProcs.js';
import { giveShield } from '../kits/kitUtils.js';

const scaled = (mods, power) => Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, v * power]));

function applySelf(game, d, power) {
  const { hero } = game;
  if (d.heal) healHero(game, hero.stats.maxHp * d.heal * power);
  if (d.shield) giveShield(game, d.shield * power, d.effect?.duration || 8);
  if (d.manaPct) hero.mana = Math.min(hero.stats.maxMana, hero.mana + hero.stats.maxMana * d.manaPct);
  if (d.cdr) cutCooldowns(game, (cd) => cd - d.cdr, d.id);
  const effect = d.effect || d.aura;
  // In squadra le aure arrivano tutte dall'area a terra, così valgono le regole di squadra
  if (effect && !(d.aura && game.party)) applyBuff(game, d.id, { duration: d.effect ? d.effect.duration : d.interval + 0.1, mods: scaled(effect.mods, power) });
}

export function castData(game, def, variant, power) {
  const d = { ...def, ...variant.set };
  if (d.shape === 'parry') return startParry(game, d, power);
  if (!SHAPES[d.shape](game, d, power)) return false;
  applySelf(game, d, power);
  return true;
}
