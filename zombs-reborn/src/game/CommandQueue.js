// Ordini del giocatore: entrano con il tick in cui valgono e si eseguono dentro la simulazione.
// Un ordine che non può ancora partire resta in attesa per la durata del buffer
import { castSkill } from './SkillSystem.js';
import { startDodge } from './DodgeSystem.js';
import { toggleMount } from './MountSystem.js';
import { startCombo } from './ComboChain.js';
import { asOwner } from './partyHooks.js';

export const BUFFER_MS = 95;
export const LOCAL_HERO = 'local';

// Frecce e non riferimenti diretti: skill e schivata importano a loro volta questo modulo
const HANDLERS = {
  dodge: (game, payload) => startDodge(game, payload),
  cast: (game, { skillId }) => castSkill(game, skillId, { manual: true }),
  // Anche il rifiuto consuma l'ordine: l'avviso compare una volta sola
  mount: (game) => { toggleMount(game); return true; },
  combo: (game, { index }) => { startCombo(game, index); return true; },
};

export function clearCommands(game) {
  game.commands = [];
}

export function pushCommand(game, type, payload = {}, { tick = game.tick + 1, heroId = LOCAL_HERO } = {}) {
  game.commands.push({ tick, heroId, type, payload, queuedAt: null });
}

const sameIntent = (a, b) => a.type === b.type && a.heroId === b.heroId && a.payload.skillId === b.payload.skillId && a.payload.index === b.payload.index;

export function processCommands(game) {
  let i = 0;
  while (i < game.commands.length) {
    const command = game.commands[i];
    if (command.tick > game.tick) {
      i += 1;
      continue;
    }
    command.queuedAt ??= game.time;
    if (asOwner(game, command.heroId, () => HANDLERS[command.type](game, command.payload))) {
      // Partito: i doppioni ancora in coda si buttano, niente doppia esecuzione
      game.commands = game.commands.filter((c) => !sameIntent(c, command));
      i = 0;
    } else if ((game.time - command.queuedAt) * 1000 >= BUFFER_MS) game.commands.splice(i, 1);
    else i += 1;
  }
}
