// Un solo punto da cui i fatti del combattimento raggiungono Minaccia, Pietre Miliari e Taglie
import { ENEMY_TYPES } from '../data/config.js';
import { THREAT } from '../data/variants.js';
import { addThreat, threatFromKill, resetThreat } from './ThreatSystem.js';
import { advanceBounties } from './BountySystem.js';
import { refreshMilestones } from './MilestoneSystem.js';

const see = (game, id) => { game.milestones.seen[id] = true; };
const HARD = ['nightmare', 'torment'];

// Ciò che una Taglia può chiedere con `where`
const factsOf = ({ def }) => ({ id: def.id, guardian: Boolean(def.guardian), dragon: Boolean(ENEMY_TYPES[def.id]?.dragon) });

const HANDLERS = {
  kill(game, { mob }) {
    advanceBounties(game, 'kill', factsOf(mob));
    if (mob.def.elite) advanceBounties(game, 'elite');
    if (game.dungeon) return;
    if (mob.def.hunter) {
      resetThreat(game);
      see(game, 'hunter');
      advanceBounties(game, 'hunter');
      return;
    }
    if (mob.def.isBoss) {
      advanceBounties(game, 'boss', factsOf(mob));
      if (HARD.includes(game.difficulty)) see(game, 'nightboss');
    }
    threatFromKill(game, mob);
  },
  obelisk(game) {
    addThreat(game, THREAT.obelisk);
    advanceBounties(game, 'obelisk');
  },
  perfectDodge(game) {
    advanceBounties(game, 'perfectDodge');
    if (game.dungeon) see(game, 'mastery');
  },
  // Contano solo le parate lanciate a mano
  parry(game, { manual }) {
    if (!manual) return;
    advanceBounties(game, 'parry');
    if (game.dungeon) see(game, 'mastery');
  },
  interrupt: (game) => advanceBounties(game, 'interrupt'),
  expedition: (game) => advanceBounties(game, 'expedition'),
  treasure: (game) => advanceBounties(game, 'treasure'),
  // Solo a premio incassato: durante l'attesa della regione non conta
  zoneEvent: (game, { event }) => advanceBounties(game, 'zoneEvent', { event }),
};

export function emitCombatEvent(game, type, data = {}) {
  HANDLERS[type]?.(game, data);
  game.party?.onEvent(type, data);
  if (type !== 'kill' || data.mob?.def.isBoss) refreshMilestones(game);
}
