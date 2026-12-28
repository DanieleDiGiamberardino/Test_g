// Scelte del Leader in lobby: si accetta solo ciò che il suo eroe ha sbloccato
import { EXPEDITIONS, DIFFICULTY_BY_ID, ZONES } from '../src/data/config.js';
import { isUnlocked } from '../src/game/DungeonSystem.js';
import { isDifficultyUnlocked } from '../src/game/DifficultySystem.js';
import { canTravel } from '../src/game/ZoneSystem.js';

export const defaultSettings = () => ({ activity: 'campaign', difficulty: 'normal', expedition: EXPEDITIONS[0].id, zone: 'lightshire' });

const gameView = (profile) => ({ hero: { level: profile.level }, bestiary: profile.bestiary || {}, dungeonClears: profile.dungeonClears, discoveredPortals: profile.discoveredPortals });

export const unlockedFor = (profile) => ({
  expeditions: EXPEDITIONS.filter((e) => isUnlocked(gameView(profile), e.id)).map((e) => e.id),
  difficulties: Object.keys(DIFFICULTY_BY_ID).filter((id) => isDifficultyUnlocked(profile, id)),
  zones: Object.keys(ZONES).filter((id) => canTravel(gameView(profile), id)),
});

export function applySettings(current, wanted, profile) {
  const open = unlockedFor(profile);
  const next = { ...current };
  if (['campaign', 'dungeon'].includes(wanted.activity)) next.activity = wanted.activity;
  if (open.difficulties.includes(wanted.difficulty)) next.difficulty = wanted.difficulty;
  if (open.expeditions.includes(wanted.expedition)) next.expedition = wanted.expedition;
  if (open.zones.includes(wanted.zone)) next.zone = wanted.zone;
  return next;
}

// Un cambio di Leader può lasciare scelte che il nuovo non ha: si torna a quelle di base
export function settingsValid(settings, profile) {
  const open = unlockedFor(profile);
  return open.difficulties.includes(settings.difficulty)
    && (settings.activity !== 'campaign' || open.zones.includes(settings.zone))
    && (settings.activity !== 'dungeon' || open.expeditions.includes(settings.expedition));
}
