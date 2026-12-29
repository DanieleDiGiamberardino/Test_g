// Dall'aspetto dell'eroe agli strati da disegnare. Sola lettura: le memorie stanno in WeakMap locali
import { resolveAppearance } from '../Appearance.js';
import { parseLook, HIDDEN } from '../../data/gearLooks.js';
import { getRaster, pickRaster } from './sprites/SpriteCache.js';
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
  let variants = options.get(look);
  if (!variants) options.set(look, variants = {});
  // Lo stesso aspetto serve in mappa e nei ritratti ad alta definizione
  const id = (side < 0 ? 1 : 0) + Number(hd || 0) * 2;
  variants[id] ||= build(look, side < 0, hd);
  return variants[id];
}

const PARTS = ['cape', 'thigh', 'shin', 'body', 'upper', 'fore', 'pads', 'main', 'off'];

// Strati definitivi, per opzioni: finché l'aspetto non cambia non si ricompongono le chiavi a ogni fotogramma
const settled = new WeakMap();

// Tutti gli strati pronti, o null
export function heroLayers(classId, opts) {
  const kept = settled.get(opts);
  if (kept?.classId === classId) return kept.parts;
  const parts = { head: pickRaster(headKey(classId, opts.hidden), opts) };
  let ready = Boolean(parts.head);
  let exact = parts.head === getRaster(headKey(classId, opts.hidden), opts);
  // Si chiedono tutti subito, così si caricano insieme
  for (const name of PARTS) {
    parts[name] = pickRaster(`hero/${classId}/${name}`, opts);
    ready = ready && Boolean(parts[name]);
    exact = exact && parts[name] === getRaster(`hero/${classId}/${name}`, opts);
  }
  if (!ready) return null;
  if (exact) settled.set(opts, { classId, parts });
  return parts;
}
