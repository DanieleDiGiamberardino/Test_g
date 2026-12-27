// In co-op il salvataggio resta quello locale: scheda Personaggio e Campo Base lavorano sul profilo (stessi
// sistemi del Solo, sullo slot attivo), la vista ne ricopia il risultato e il server riceve `UPDATE_HERO`
import { Save } from '../../core/Save.js';
import { saveGame } from '../../game/SaveSystem.js';
import { computeHeroStats } from '../../game/HeroStats.js';
import { refreshMilestones } from '../../game/MilestoneSystem.js';
import { BUILD_FIELDS } from '../../coop/buildFields.js';
import { sanitizePortals } from '../../game/Portals.js';

// Ciò che la vista rilegge dal profilo dopo un premio o una modifica
export const MIRRORED = [...BUILD_FIELDS, 'gold', 'fragments', 'skillAutoCast', 'warmth', 'lootFeed', 'heroName'];
const UI_FIELDS = ['panel', 'overlay', 'batch', 'campTab', 'forgeTab', 'mapTab'];

export function mirror(view, profile) {
  for (const key of MIRRORED) view[key] = profile[key];
  // Le benedizioni del Campo sono per slot
  view.saveSlot = profile.saveSlot;
  // Portali: unione, mai sostituzione
  view.discoveredPortals = sanitizePortals(view.discoveredPortals, profile.discoveredPortals);
  Object.assign(view.hero, { level: profile.hero.level, xp: profile.hero.xp });
}

// Toast, banner e scritte nati sul profilo si mostrano sulla vista
function forward(view, profile, banner) {
  for (const t of profile.toasts.splice(0)) view.pushToast(t.title, t.sub, t.ms);
  const b = profile.lastBanner;
  if (b && b !== banner) view.pushBanner(b.kind, b.eyebrow, b.title, b.sub, b.accent, b.duration);
  view.floatingTexts.push(...profile.floatingTexts.splice(0));
}

// `fn` vede il profilo dove si trova l'eroe in co-op. Posizione, zona e spedizione tornano com'erano prima
// di salvare: nel salvataggio non finiscono mai coordinate della stanza
export function editProfile(profile, view, fn) {
  const { hero } = profile;
  const saved = { x: hero.x, y: hero.y, dead: hero.dead, zone: profile.currentZone, dungeon: profile.dungeon };
  const banner = profile.lastBanner;
  Object.assign(hero, { x: view.hero.x, y: view.hero.y, dead: view.hero.dead });
  profile.currentZone = view.currentZone;
  profile.dungeon = view.dungeon ? { metrics: {} } : null;
  for (const key of UI_FIELDS) profile[key] = view[key];
  profile.skillAutoCast = [...view.skillAutoCast];
  profile.warmth = view.warmth;
  profile.toasts = [];
  profile.floatingTexts.length = 0;
  // La HUD si ridisegna dalla vista, non dal profilo fermo
  profile.emitHud = () => {};
  try {
    fn();
    refreshMilestones(profile);
  } finally {
    delete profile.emitHud;
    Object.assign(hero, { x: saved.x, y: saved.y, dead: saved.dead });
    profile.currentZone = saved.zone;
    profile.dungeon = saved.dungeon;
    saveGame(profile);
    for (const key of UI_FIELDS) view[key] = profile[key];
    Object.assign(profile, { panel: null, overlay: null, batch: null });
    mirror(view, profile);
    forward(view, profile, banner);
    view.emitHud();
  }
}

// Tutto ciò che, cambiando, cambia l'eroe sul server
export function buildSignature(profile, slot) {
  const { equipped, camp, hero } = profile;
  const relic = equipped.relic;
  return JSON.stringify([
    hero.level, computeHeroStats(profile), equipped, relic && [relic.uid, relic.grade || 0], profile.enhance,
    profile.talents, profile.equippedSkills, profile.skillCombos, profile.skillVariants, profile.presets, profile.paragon.ranks,
    camp?.stations, camp?.blessings?.[slot], camp?.mounts, profile.warmth > 0, profile.inventory.length, profile.transmog,
  ]);
}

export function heroUpdate(profile, slot) {
  saveGame(profile);
  return { t: 'UPDATE_HERO', save: Save.load(profile.saveSlot), camp: profile.camp, slot };
}
