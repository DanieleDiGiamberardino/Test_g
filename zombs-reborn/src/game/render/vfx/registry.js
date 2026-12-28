// Nome dell'archetipo → disegni. Ogni voce può avere: `ground` e `air` (anelli, fendenti e zone, sotto e
// sopra i nemici), `wait` e `fall` (colpo annunciato), `mark` (residuo dell'impatto), `field` (zona persistente)
import { crack } from './impacts.js';
import { banner, prayer } from './fields.js';
import { storm, vortex } from './whirl.js';
import { cone } from './flows.js';
import { NOVAS } from './novas.js';
import { AURAS } from './auras.js';
import { slash, slam } from './strikes.js';
import { PARRIES } from './parries.js';
import { ZONES_ART } from './zones.js';
import { consecrate } from './consecrate.js';
import { rainFire, rainMire } from './rains.js';
import { meteor } from './signatures/meteor.js';
import { glacial, ionstorm } from './signatures/mage.js';
import { carnage, bastion, cavalry } from './signatures/warrior.js';
import { deadshot, pierced, huntnet, deluge } from './signatures/archer.js';
import { judgement, verdict, miracle, blessed, lightbanner } from './signatures/cleric.js';

export const ARCHETYPES = {
  sky: meteor, glacial, ionstorm, carnage, bastion, cavalry, deadshot, pierced, huntnet, deluge, judgement, verdict, miracle, blessed, lightbanner,
  crack, slash, slam, cone, rainFire, rainMire, vortex,
  banner: { ...banner, field: true }, storm: { ...storm, field: true },
  ...NOVAS, ...AURAS, ...ZONES_ART, ...PARRIES,
};

// Zone senza `vfx`: si riconoscono dallo stile (`banner` senza nome = cura della Preghiera)
const STYLE_FIELDS = { consecrate, banner: prayer };

// Il nome può arrivare dalla rete: solo le voci vere
export const archetype = (vfx) => (Object.hasOwn(ARCHETYPES, vfx) ? ARCHETYPES[vfx] : null);

// Disegno di una zona persistente, o null se non ne ha uno suo
export function fieldArt(area) {
  const art = archetype(area.vfx);
  if (art) return art.field ? art : null;
  return Object.hasOwn(STYLE_FIELDS, area.style) ? STYLE_FIELDS[area.style] : null;
}
