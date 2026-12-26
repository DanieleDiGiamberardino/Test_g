// Scelte del Leader in lobby: si accetta solo ciò che il suo eroe ha sbloccato
import { EXPEDITIONS, DIFFICULTY_BY_ID, ZONES } from '../src/data/config.js';
import { isUnlocked } from '../src/game/DungeonSystem.js';
import { isDifficultyUnlocked } from '../src/game/DifficultySystem.js';

export const defaultSettings = () => ({ activity: 'campaign', difficulty: 'normal', expedition: EXPEDITIONS[0].id, zone: 'lightshire' });

const gameView = (profile) => ({ hero: { level: profile.level }, dungeonClears: profile.dungeonClears });

export const unlockedFor = (profile) => ({
  expeditions: EXPEDITIONS.filter((e) => isUnlocked(gameView(profile), e.id)).map((e) => e.id),
  difficulties: Object.keys(DIFFICULTY_BY_ID).filter((id) => isDifficultyUnlocked(profile, id)),
});

export function applySettings(current, wanted, profile) {
  const open = unlockedFor(profile);
  const next = { ...current };
  if (['campaign', 'dungeon'].includes(wanted.activity)) next.activity = wanted.activity;
  if (open.difficulties.includes(wanted.difficulty)) next.difficulty = wanted.difficulty;
  if (open.expeditions.includes(wanted.expedition)) next.expedition = wanted.expedition;
  if (Object.hasOwn(ZONES, wanted.zone)) next.zone = wanted.zone;
  return next;
}

// Un cambio di Leader può lasciare scelte che il nuovo non ha: si torna a quelle di base
export function settingsValid(settings, profile) {
  const open = unlockedFor(profile);
  return open.difficulties.includes(settings.difficulty)
    && (settings.activity !== 'dungeon' || open.expeditions.includes(settings.expedition));
}
