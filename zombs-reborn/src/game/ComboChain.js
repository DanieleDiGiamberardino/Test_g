// Esecuzione di una catena: un passo ogni `cadence`, mai un blocco. Nessuna casualità.
// (`ComboSystem.js` sono invece gli stati Innesco → Detonazione)
import { SKILL_BY_ID } from '../data/config.js';
import { CHAIN } from '../data/comboChains.js';
import { castSkill, getSkillCost, isSkillReady } from './SkillSystem.js';
import { addFloatingText } from './Effects.js';

export function startCombo(game, index) {
  const { hero } = game;
  const ids = game.skillCombos[index];
  if (!ids || ids.length < CHAIN.min || hero.dead || game.isBlocked()) return false;
  // Ripremere il tasto della catena in corso non la fa ripartire
  if (hero.combo?.index === index) return false;
  hero.combo = { index, ids: [...ids], step: 0, timer: 0, waited: 0, cast: 0, spent: 0 };
  updateCombo(game, 0);
  return true;
}

function finish(game, run) {
  const { hero } = game;
  hero.combo = null;
  if (run.cast !== run.ids.length) return;
  hero.mana = Math.min(hero.stats.maxMana, hero.mana + Math.round(run.spent * CHAIN.manaBack));
  addFloatingText(game, hero.x, hero.y - 56, 'CATENA!', '#facc15', 1.2, 'combo');
  game.emitHud();
}

export function updateCombo(game, dt) {
  const { hero } = game;
  const run = hero.combo;
  if (!run) return;
  if (hero.dead) { hero.combo = null; return; }
  if (run.timer > 1e-9) {
    run.timer -= dt;
    if (run.timer > 1e-9) return;
  }
  if (hero.dash || hero.dodge) {
    run.waited += dt;
    if (run.waited >= CHAIN.wait) hero.combo = null;
    return;
  }
  // Un passo non pronto (Mana o ricarica) si salta subito: la catena non aspetta
  while (run.step < run.ids.length) {
    const id = run.ids[run.step];
    const last = run.step === run.ids.length - 1;
    const boost = last && run.cast === run.step && !CHAIN.support.includes(SKILL_BY_ID[id].ai) ? 1 + CHAIN.boost : 1;
    const cost = isSkillReady(game, id) ? getSkillCost(game, id) : 0;
    const done = castSkill(game, id, { manual: true, combo: true, boost });
    // La skill può aver ucciso l'eroe (riflesso, esplosione)
    if (hero.combo !== run) return;
    run.step += 1;
    if (!done) continue;
    run.cast += 1;
    run.spent += cost;
    if (run.step < run.ids.length) {
      run.timer = CHAIN.cadence;
      run.waited = 0;
      return;
    }
  }
  finish(game, run);
}
