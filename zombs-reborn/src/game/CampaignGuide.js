// Dove si completa la Pietra Miliare corrente: regione, luogo e punto sulla mappa. Solo per gli occhi del
// giocatore (tracker, mappe, freccia): l'AFK segue `ObjectiveGuide.js`, che resta com'è
import { ZONES, ENEMY_TYPES, EXPEDITIONS, DIFFICULTY_BY_ID, DUNGEON } from '../data/config.js';
import { currentMilestone, milestoneState } from './MilestoneSystem.js';
import { areaLevels, getDifficulty } from './DifficultySystem.js';
import { getZone, canTravel } from './ZoneSystem.js';
import { firstStep, getObjectiveSpawn } from './ObjectiveGuide.js';
import { isUnlocked, isCleared } from './DungeonSystem.js';

const isBoss = (s) => Boolean(ENEMY_TYPES[s.type].isBoss);
const entranceZone = (id) => Object.values(ZONES).find((z) => z.entrances.some((e) => e.id === id));

// Senza un luogo sulla mappa: il pannello in cui si fa
const panel = (place, note = '') => ({ region: null, place, note });

// Un punto della regione `zone`: nella propria si indica, altrove si passa dal varco
function toward(game, zone, point, place, note = '') {
  const here = zone.id === game.currentZone;
  const open = here || canTravel(game, zone.id);
  const exit = open && !here ? firstStep(game, (id) => id === zone.id) : null;
  return {
    region: zone.name, place, spawnId: point.type ? point.id : null, entranceId: point.type ? null : point.id,
    point: here ? { x: point.x, y: point.y, radius: point.radius || 60 } : null,
    // Regione aperta ma nessun varco percorribile da qui: ci si arriva da un Portale
    exit, note: open ? note || (here || exit ? '' : 'Usa un Portale dalla Mappa [N]') : zone.unlock.hint, blocked: !open,
  };
}

function bossGuide(game, type) {
  const zone = Object.values(ZONES).find((z) => z.spawns.some((s) => s.type === type));
  const spawn = zone.spawns.find((s) => s.type === type);
  // La stessa soglia con cui l'AFK si sente pronto
  const need = areaLevels(game, spawn)[0] - 1;
  const low = game.hero.level < need;
  const guide = toward(game, zone, spawn, spawn.name, low ? `Preparati: Lv. ${need}` : '');
  return { ...guide, low };
}

// La spedizione che fa avanzare: la prima aperta non ancora completata tra quelle che contano
function expeditionGuide(game, counts = () => true, note = '') {
  const open = EXPEDITIONS.filter((e) => isUnlocked(game, e.id));
  const target = open.find((e) => counts(e) && !isCleared(game, e.id)) || open.find((e) => !isCleared(game, e.id)) || open.at(-1) || EXPEDITIONS[0];
  const zone = entranceZone(target.id);
  const low = !open.length;
  return {
    ...toward(game, zone, zone.entrances.find((e) => e.id === target.id), target.name, low ? `Preparati: Lv. ${DUNGEON.unlockLevel}` : note), low,
  };
}

function unlockGuide(game, id) {
  const { unlock, hint } = DIFFICULTY_BY_ID[id];
  if (unlock.bestiary) return { ...bossGuide(game, unlock.bestiary), note: hint };
  return expeditionGuide(game, (e) => (unlock.clear ? e.id === unlock.clear : e.level >= unlock.clearLevel), hint);
}

// Un Boss qualsiasi in Incubo: quello della regione in cui ci si trova
function nightBossGuide(game) {
  const spawn = getZone(game).spawns.find(isBoss);
  const guide = bossGuide(game, spawn.type);
  if (['nightmare', 'torment'].includes(getDifficulty(game).id)) return guide;
  return { ...guide, note: 'Passa a Incubo dalla Mappa [M]' };
}

const SEEN = {
  mastery: (game) => expeditionGuide(game, () => false, 'Schivata Perfetta o Parata in spedizione'),
  nightboss: nightBossGuide,
  hunter: (game) => panel('Qualsiasi regione in Tormento', game.difficulty === 'torment' ? 'Riempi la Minaccia per attirarlo' : 'Passa a Tormento dalla Mappa [M]'),
};

const GUIDES = {
  bestiary: bossGuide,
  awaken: () => panel('Forgia → Enhance', 'Porta uno slot a +5'),
  evolved: () => panel('Personaggio → Talenti'),
  clears: (game) => expeditionGuide(game),
  unlock: unlockGuide,
  seen: (game, id) => SEEN[id](game),
};

// Le guide per una tappa qualsiasi; `target` è dove conviene andare adesso
export function guideFor(game, stone) {
  const [kind, arg] = Object.entries(stone.check)[0];
  const guide = { region: null, point: null, exit: null, note: '', low: false, blocked: false, ...GUIDES[kind](game, arg) };
  // Non ancora pronto: ci si allena qui, e la meta resta segnata sulla mappa. Verso la tana di un Boss si
  // parte comunque: nella sua regione ci sono nemici più adatti
  const wait = guide.blocked || (guide.low && (guide.point || guide.entranceId));
  const field = wait ? getObjectiveSpawn(game) : null;
  guide.training = field && field.id !== guide.spawnId ? field : null;
  if (guide.training) guide.exit = null;
  guide.target = guide.training || guide.point || guide.exit;
  return guide;
}

export function campaignGuide(game) {
  if (game.dungeon) return null;
  const stone = currentMilestone(game);
  return stone && milestoneState(game, stone.id) === 'open' ? guideFor(game, stone) : null;
}

export const guideLine = ({ region, place }) => (region ? `${region} → ${place}` : place);

// Le righe piccole: da dove si passa, cosa manca, dove allenarsi
export function guideNotes(guide) {
  return [
    guide.exit && `Passa da: ${guide.exit.name}`,
    guide.note,
    guide.training && `Allenati: ${guide.training.name}`,
  ].filter(Boolean);
}
