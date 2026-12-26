// "Effetti Alleati": quanto si vede ciò che producono i compagni (`ally`). Il resto è sempre pieno
import { getSettings } from '../../core/Settings.js';
import { ALLY_FADE } from '../../data/settings.js';

export function allyAlpha(o, mode = getSettings().allyFx) {
  if (!o.ally || mode === 'full') return 1;
  return mode === 'support' ? 0 : ALLY_FADE;
}
