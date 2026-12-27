// Dall'aspetto dell'eroe agli strati da disegnare. Sola lettura: le memorie stanno in WeakMap locali
import { resolveAppearance } from '../Appearance.js';
import { parseLook, HIDDEN } from '../../data/gearLooks.js';
import { pickRaster } from './sprites/SpriteCache.js';
import { headKey } from './art/heroManifest.js';

const resolved = new WeakMap();
const options = new WeakMap();

// Alleati e anteprime portano l'aspetto già risolto (`game.look`); per gli altri si ricalcola solo
// quando cambia un pezzo, un potenziamento o il Guardaroba
export function lookFor(game) {
  if (game.look) return game.look;
  const { hero, equipped, enhance, transmog } = game;
  const { weapon, helm, armor } = equipped;
  const upWeapon = enhance?.weapon || 0;
  const upArmor = enhance?.armor || 0;
  const m = resolved.get(hero);
  if (m && m.classId === hero.classId && m.weapon === weapon && m.helm === helm && m.armor === armor
    && m.upWeapon === upWeapon && m.upArmor === upArmor && m.transmog === transmog) return m.look;
  const look = resolveAppearance({ classId: hero.classId, equipped, enhance, transmog });
  resolved.set(hero, { classId: hero.classId, weapon, helm, armor, upWeapon, upArmor, transmog, look });
  return look;
}

function build(look, west, hd) {
  const weapon = parseLook(look.weapon);
  const armor = parseLook(look.armor);
  const helm = parseLook(look.helm);
  return {
    west,
    hd,
    hidden: look.helm === HIDDEN,
    weapon: weapon?.rarity,
    wband: weapon?.band,
    accent: look.accent,
    armor: armor?.rarity,
    aband: armor?.band,
    aset: armor?.setId,
    helm: helm?.rarity,
    hband: helm?.band,
    hset: helm?.setId,
  };
}

export function spriteOptions(look, side, hd) {
  let pair = options.get(look);
  if (!pair) {
    pair = [build(look, false, hd), build(look, true, hd)];
    options.set(look, pair);
  }
  return pair[side < 0 ? 1 : 0];
}

// Tutti gli strati pronti, o null
export function heroLayers(classId, opts) {
  const parts = {
    cape: pickRaster(`hero/${classId}/cape`, opts),
    body: pickRaster(`hero/${classId}/body`, opts),
    head: pickRaster(headKey(classId, opts.hidden), opts),
    main: pickRaster(`hero/${classId}/main`, opts),
    off: pickRaster(`hero/${classId}/off`, opts),
  };
  return parts.cape && parts.body && parts.head && parts.main && parts.off ? parts : null;
}
