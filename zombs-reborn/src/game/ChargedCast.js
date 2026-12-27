// Colpi caricati (`charge` nei dati): si tende per un attimo camminando liberi, poi il colpo parte
// rimirando. Solo morte, viaggio e ingresso in spedizione annullano la carica (`freshCombatState`)
import { SHAPES } from './skills/shapes.js';
import { aim } from './kits/kitUtils.js';
import { voiceSkill } from './SoundSkills.js';

export function startCharge(game, d, power) {
  const { hero } = game;
  // Un arco solo: finché un colpo è teso il secondo aspetta
  if (hero.charge || !aim(game, d.range)) return false;
  hero.charge = { id: d.id, time: d.charge, windup: d.charge, angle: hero.angle, def: d, power };
  voiceSkill(game, d.id, 'draw', 'playPlace');
  return true;
}

export function updateCharge(game, dt) {
  const { hero } = game;
  const c = hero.charge;
  if (!c) return;
  c.time -= dt;
  if (c.time > 1e-9) return;
  hero.charge = null;
  // Bersaglio morto o uscito di portata: il colpo parte comunque nell'ultima direzione
  if (!aim(game, c.def.range)) hero.angle = c.angle;
  SHAPES[c.def.shape](game, { ...c.def, loose: true }, c.power);
}
