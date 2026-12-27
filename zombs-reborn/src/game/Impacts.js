// Impatti delle abilità (`game.impacts`): dove, quanto forte e di che elemento. Solo dati per disegno,
// suono e rete: nessuna casualità, nessuna particella, nessun effetto sulla simulazione
import { SKILL_BY_ID } from '../data/config.js';
import { IMPACT } from '../data/fx.js';

// 3 = firma (Keystone), 2 = colpo pesante, 1 = tutto il resto
export function impactWeight(id) {
  const skill = SKILL_BY_ID[id];
  if (skill?.tier === 5) return 3;
  return (skill?.stagger || 0) >= IMPACT.heavyStagger ? 2 : 1;
}

export function addImpact(game, { x, y, radius, weight = 1, theme = null }) {
  const list = (game.impacts ||= []);
  if (list.length >= IMPACT.max) list.shift();
  list.push({ x, y, radius, weight, theme, life: IMPACT.life, maxLife: IMPACT.life });
}

export const skillImpact = (game, d, x, y, radius) => addImpact(game, {
  x, y, radius, weight: impactWeight(d.id), theme: d.theme || d.vfx || null,
});

export function updateImpacts(game, dt) {
  if (!game.impacts?.length) return;
  for (const o of game.impacts) o.life -= dt;
  game.impacts = game.impacts.filter((o) => o.life > 0);
}
