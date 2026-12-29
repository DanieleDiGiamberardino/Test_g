// Sprite di nemici e Boss. Le chiavi sono quelle di gioco: `def.sprite`, `def.archetype`, `def.id` e `boss_<spedizione>`.
// I comuni stanno in foeManifest.js, i Boss e l'Obelisco in bossManifest.js
import { foeEntries } from './foeManifest.js';
import { bossEntries } from './bossManifest.js';

export const mobEntries = () => ({ ...foeEntries(), ...bossEntries() });
