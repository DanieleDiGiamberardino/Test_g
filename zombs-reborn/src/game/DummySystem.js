// Il Manichino entra in `game.mobs` solo con l'eroe nei pressi e senza `createMob`: nessun tiro
// casuale, nessun effetto sulle simulazioni lontane dal villaggio
import { DUMMY } from '../data/dummy.js';
import { DUNGEON_DEFENSE_PER_LEVEL } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { createStagger } from './StaggerSystem.js';
import { createMeter } from './DpsMeter.js';
import { addFloatingText } from './Effects.js';

const HP = 1e12;

export const findDummy = (game) => game.mobs.find((m) => m.def.dummy && !m.dead) || null;

export const dummyDistance = (game) => {
  const spot = getZone(game).camp.dummy;
  return Math.hypot(game.hero.x - spot.x, game.hero.y - spot.y);
};

function createDummy(game, spot) {
  const boss = game.dummyMode === 'boss';
  const { name, radius, defense } = DUMMY.modes[boss ? 'boss' : 'normal'];
  const def = {
    id: 'training_dummy', name, shortName: name, dummy: true, isBoss: boss, radius, speed: 0, hp: HP, damage: 0,
    level: game.hero.level, defense: Math.round(defense * (1 + DUNGEON_DEFENSE_PER_LEVEL * (game.hero.level - 1))),
    attackRate: 1, aggro: 0, xp: 0, gold: [0, 0], dropChance: 0, color: '#a16207', accent: boss ? '#ef4444' : '#fde68a',
  };
  return {
    x: spot.x, y: spot.y, homeX: spot.x, homeY: spot.y, def, pack: { dummy: true }, radius, hp: HP, maxHp: HP,
    angle: Math.PI, state: 'idle', attackCooldown: 0, attackAnim: 0, telegraph: null, hitFlash: 0, flankSign: 1, dead: false,
    ...(boss ? { stagger: createStagger() } : {}),
  };
}

function removeDummies(game) {
  for (let i = game.mobs.length - 1; i >= 0; i--) {
    if (!game.mobs[i].def.dummy) continue;
    game.mobs[i].dead = true;
    game.mobs.splice(i, 1);
  }
}

export function setDummyMode(game, mode) {
  if (!DUMMY.modes[mode]) return;
  game.dummyMode = mode;
  // Il Manichino è uno solo: cambiando tipo ripartono le misure di tutta la squadra
  if (game.party) for (const member of game.party.members.values()) member.meter = createMeter();
  else game.meter = createMeter();
  removeDummies(game);
  updateDummy(game, 0);
  game.emitHud();
}

export function togglePractice(game) {
  game.dummyPractice = !game.dummyPractice;
  game.practiceTimer = 0;
  game.emitHud();
}

export function resetMeter(game) {
  game.meter = createMeter();
  game.emitHud();
}

// Cerchio innocuo sotto i piedi dell'eroe: allena Schivata Perfetta e Parata
function practice(game, dummy, dt) {
  if (!game.dummyPractice || game.hero.dead || dummyDistance(game) > DUMMY.panelRange) return;
  game.practiceTimer -= dt;
  if (game.practiceTimer > 0) return;
  const { every, windup, radius } = DUMMY.practice;
  game.practiceTimer = every;
  game.blasts.push({ shape: 'circle', x: game.hero.x, y: game.hero.y, radius, time: windup, windup, damage: 0, harmless: true, source: dummy });
  addFloatingText(game, dummy.x, dummy.y - 50, 'Prova!', '#fde68a', 1);
}

export function updateDummy(game, dt) {
  const spot = getZone(game).camp.dummy;
  // Basta un eroe nei pressi, chiunque sia
  if (game.dungeon || !game.heroes.some((h) => Math.hypot(h.x - spot.x, h.y - spot.y) <= DUMMY.presence)) {
    removeDummies(game);
    return;
  }
  let dummy = findDummy(game);
  if (!dummy || dummy.homeX !== spot.x || dummy.homeY !== spot.y) {
    removeDummies(game);
    dummy = createDummy(game, spot);
    game.mobs.push(dummy);
  }
  // Attrazioni e spinte non lo spostano; il livello segue l'eroe
  Object.assign(dummy, { x: spot.x, y: spot.y, stun: 0, state: 'idle', hp: HP });
  dummy.def.level = game.hero.level;
  if (game.party) game.party.each(() => practice(game, dummy, dt));
  else practice(game, dummy, dt);
}
