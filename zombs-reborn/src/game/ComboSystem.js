import { COMBOS, COMBO_STATES, COMBO_COOLDOWN, JUDGEMENT, SKILL_BY_ID } from '../data/config.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { rollHit } from './DamageSystem.js';
import { comboModifiers, spreadBurn } from './TalentEffects.js';
import { fireProcs } from './TalentProcs.js';
import { addFloatingText, addRing } from './Effects.js';
import { spawnFx } from './VisualFx.js';
import { currentApplier } from './partyHooks.js';

export const hasState = (mob, id) => (mob.states?.[id] || 0) > 0;

export function applyState(mob, id, duration = COMBO_STATES[id].duration) {
  if (mob.dead) return;
  mob.states ||= {};
  mob.states[id] = Math.max(mob.states[id] || 0, duration);
  const by = currentApplier();
  if (by) (mob.stateBy ||= {})[id] = by;
}

export function updateComboTimers(mob, dt) {
  for (const bag of [mob.states, mob.comboCd]) {
    if (!bag) continue;
    for (const id of Object.keys(bag)) if (bag[id] > 0) bag[id] -= dt;
  }
  if (mob.breach > 0) mob.breach -= dt;
  if (mob.sunder > 0) mob.sunder -= dt;
  if (mob.slow > 0) mob.slow -= dt;
}

const ready = (mob, id) => !((mob.comboCd?.[id] || 0) > 0);
function cool(mob, id) {
  mob.comboCd ||= {};
  mob.comboCd[id] = COMBO_COOLDOWN;
}

// Le esplosioni passano da damageMob: non ne innescano altre
function burst(game, mob, id, combo, holy, state = 'consecrated') {
  cool(mob, id);
  const { hero } = game;
  if (holy) hero.mana = Math.min(hero.stats.maxMana, hero.mana + JUDGEMENT.mana);
  addFloatingText(game, mob.x, mob.y - mob.radius - 24, combo.name, combo.color, 1.3, 'combo');
  spawnFx(game, 'combo', mob.x, mob.y, combo.color);
  fireProcs(game, 'combo');
  // Detonare l'innesco di un compagno vale il Bonus Sinergia
  const synergy = game.party?.synergy(mob, state) ?? 1;
  if (!combo.mult) return;
  const talent = comboModifiers(game, id);
  const mult = combo.mult * (holy ? 1 + JUDGEMENT.bonus : 1) * talent.damage * synergy;
  const radius = combo.radius * talent.radius;
  const { dmg, isCrit } = rollHit(hero.stats, { mult, forceCrit: combo.crit });
  addRing(game, mob.x, mob.y, radius, combo.color, 0.4);
  forEachMobInRadius(game, mob.x, mob.y, radius, (m) => {
    // Un'esplosione per mischia: chi è colpito non ne scatena subito un'altra uguale
    cool(m, id);
    if (combo.sunder) m.sunder = combo.sunder.duration;
    damageMob(game, m, dmg, { isCrit, silent: true });
  });
  if (combo.sunder) mob.sunder = combo.sunder.duration;
  if (id === 'ignite') spreadBurn(game, mob);
}

function detonate(game, mob, tags) {
  const holy = hasState(mob, 'consecrated');
  let fired = false;
  for (const [id, combo] of Object.entries(COMBOS)) {
    if (!tags.includes(combo.tag) || !ready(mob, id)) continue;
    const state = combo.states.find((s) => hasState(mob, s));
    if (!state) continue;
    mob.states[state] = 0;
    if (combo.breach) mob.breach = combo.breach.duration;
    burst(game, mob, id, combo, holy, state);
    fired = true;
  }
  if (!fired && holy && tags.length && ready(mob, 'judgement')) burst(game, mob, 'judgement', JUDGEMENT, true);
}

// Prima detonano gli stati già presenti, poi il colpo lascia i suoi: nessuna auto-detonazione
export function onComboHit(game, mob, skillId, extra = null) {
  const skill = SKILL_BY_ID[skillId];
  const variant = skill?.variants.find((v) => v.id === game.skillVariants[skillId]);
  if (skill?.tags?.length) detonate(game, mob, skill.tags);
  for (const id of [...(skill?.applies || []), ...(variant?.applies || []), ...(extra || [])]) applyState(mob, id);
}
