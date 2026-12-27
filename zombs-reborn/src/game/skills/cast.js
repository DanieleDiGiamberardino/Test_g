// Esecutore delle skill descritte dai dati: forma (shapes.js), poi gli effetti sull'eroe
import { SHAPES } from './shapes.js';
import { startParry } from '../ParrySystem.js';
import { startCharge } from '../ChargedCast.js';
import { spawnArea } from '../ProjectileSystem.js';
import { healHero } from '../HeroSystem.js';
import { applyBuff } from '../BuffSystem.js';
import { cutCooldowns } from '../TalentProcs.js';
import { giveShield } from '../kits/kitUtils.js';

// La riduzione delle ricariche non cresce con l'efficacia: resta quella scritta nel testo
export const scaled = (mods, power) => Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, k === 'cdr' ? v : v * power]));

// Cura a tempo attorno all'eroe: la quota `over.share` della cura, per chi resta vicino
function healOver(game, d, power) {
  const { x, y } = game.hero;
  const { share, duration, interval } = d.over;
  spawnArea(game, { x, y, radius: d.radius, follow: true, duration, interval, regenPct: (d.heal * share * power) / duration, style: 'banner', color: '#4ade80' });
}

function applySelf(game, d, power) {
  const { hero } = game;
  if (d.heal) healHero(game, hero.stats.maxHp * d.heal * (1 - (d.over?.share || 0)) * power);
  if (d.over) healOver(game, d, power);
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
  if (!(d.charge ? startCharge : SHAPES[d.shape])(game, d, power)) return false;
  applySelf(game, d, power);
  return true;
}
