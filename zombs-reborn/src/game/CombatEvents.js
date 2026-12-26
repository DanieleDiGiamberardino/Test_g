// Un solo punto da cui i fatti del combattimento raggiungono Minaccia, Pietre Miliari e Taglie
import { THREAT } from '../data/variants.js';
import { addThreat, threatFromKill, resetThreat } from './ThreatSystem.js';
import { advanceBounties } from './BountySystem.js';
import { refreshMilestones } from './MilestoneSystem.js';

const see = (game, id) => { game.milestones.seen[id] = true; };
const HARD = ['nightmare', 'torment'];

const HANDLERS = {
  kill(game, { mob }) {
    advanceBounties(game, 'kill');
    if (mob.def.elite) advanceBounties(game, 'elite');
    if (game.dungeon) return;
    if (mob.def.hunter) {
      resetThreat(game);
      see(game, 'hunter');
      advanceBounties(game, 'hunter');
      return;
    }
    if (mob.def.isBoss) {
      advanceBounties(game, 'boss');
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
};

export function emitCombatEvent(game, type, data = {}) {
  HANDLERS[type]?.(game, data);
  game.party?.onEvent(type, data);
  if (type !== 'kill' || data.mob?.def.isBoss) refreshMilestones(game);
}
