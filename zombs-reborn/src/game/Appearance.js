// Dall'equipaggiamento (più il Trasmog dell'eroe) al descrittore di ciò che si vede. Logica pura, senza casualità
import { LOOK_SLOTS, HIDDEN, SET_LOOKS, bandOf, auraStage, isLook, parseLook } from '../data/gearLooks.js';

export const emptyTransmog = () => ({ weapon: null, helm: null, armor: null, hideHelm: false });

export function sanitizeTransmog(value) {
  const clean = emptyTransmog();
  if (!value || typeof value !== 'object') return clean;
  for (const slot of LOOK_SLOTS) if (isLook(slot, value[slot])) clean[slot] = value[slot];
  clean.hideHelm = value.hideHelm === true;
  return clean;
}

// L'aspetto di un oggetto, o null se il suo slot non si vede. I Set non hanno armi
export function lookOf(item) {
  if (!item || !LOOK_SLOTS.includes(item.slot)) return null;
  const id = item.setId && item.slot !== 'weapon' ? `set.${item.setId}` : `${item.rarity}.${bandOf(item.level || 1)}`;
  return isLook(item.slot, id) ? id : null;
}

// L'arma prende l'accento del Set quando elmo e armatura visibili sono dello stesso
function accentOf(helm, armor) {
  const set = parseLook(armor)?.setId;
  return set && parseLook(helm)?.setId === set ? set : null;
}

export function resolveAppearance({ classId, equipped = {}, enhance = {}, transmog = null }) {
  const t = transmog || emptyTransmog();
  const weapon = t.weapon || lookOf(equipped.weapon);
  const armor = t.armor || lookOf(equipped.armor);
  const helm = t.hideHelm ? HIDDEN : t.helm || lookOf(equipped.helm);
  return {
    classId,
    weapon,
    helm,
    armor,
    accent: accentOf(helm, armor),
    // Il potenziamento è dello slot: l'aura segue il pezzo vero, anche con un altro aspetto
    auraW: equipped.weapon ? auraStage(enhance.weapon || 0) : 0,
    auraA: equipped.armor ? auraStage(enhance.armor || 0) : 0,
  };
}

// Forma compatta per la card di stanza
export const encodeLook = ({ weapon, helm, armor, accent, auraW, auraA }) => [weapon, helm, armor, accent, auraW, auraA];

// Il server si può scegliere con `?ws=`: ogni campo fuori catalogo torna alla base
export function decodeLook(classId, data) {
  const [weapon, helm, armor, accent, auraW, auraA] = Array.isArray(data) ? data : [];
  const stage = (v) => (Number.isInteger(v) ? Math.max(0, Math.min(3, v)) : 0);
  return {
    classId,
    weapon: isLook('weapon', weapon) ? weapon : null,
    helm: helm === HIDDEN || isLook('helm', helm) ? helm : null,
    armor: isLook('armor', armor) ? armor : null,
    accent: SET_LOOKS.includes(accent) ? accent : null,
    auraW: stage(auraW),
    auraA: stage(auraA),
  };
}
