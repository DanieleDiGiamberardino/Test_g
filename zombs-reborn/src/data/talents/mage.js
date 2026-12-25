import { node, branch, buildTree } from './index.js';

export const MAGE_TREE = buildTree(
  node('mg_root', 'Concentrazione', 'Dopo un’abilità il prossimo dardo fa +50% danni.', 'empower', { bonus: 0.5 }),
  [
    branch('pyro', 'Piromante', '#fb923c', [
      node('mp_ember', 'Scintille', 'I dardi hanno il 25% di Bruciare.', 'basicState', { state: 'burn', chance: 0.25 }),
      node('mp_pyre', 'Pira', 'I nemici che muoiono Bruciando esplodono.', 'killBlast', { state: 'burn', radius: 100, mult: 1.5 }),
      node('mp_combust', 'Combustione', 'Contro i nemici Bruciati: +25% danni, e curi il 3% del danno.', 'stateBonus', { states: ['burn'], bonus: 0.25, healPct: 0.03 }),
      node('mp_overflow', 'Traboccamento', 'Ogni 3° dardo esplode ad area.', 'nth', { every: 3, radius: 110, mult: 0.9 }),
      node('mp_wildfire', 'Incendio', 'Detonazioni e morti di nemici Bruciati propagano la Bruciatura a chi è vicino.', 'spreadBurn', { radius: 150 }),
    ]),
    branch('cryo', 'Criomante', '#7dd3fc', [
      node('mc_rime', 'Brina', 'I dardi hanno il 20% di Congelare.', 'basicState', { state: 'frozen', chance: 0.2 }),
      node('mc_brittle', 'Fragilità', '+35% danni ai nemici Congelati o Storditi.', 'stateBonus', { states: ['frozen', 'stun'], bonus: 0.35 }),
      node('mc_barrier', 'Barriera Istintiva', 'Sotto il 35% HP: scudo per 6s, ogni 30s.', 'lastStand', { threshold: 0.35, shieldPct: 0.3, duration: 6, cooldown: 30 }),
      node('mc_shatter', 'Frantumazione Glaciale', 'La Frantumazione ha raggio +60% e fa +30% danni.', 'comboBoost', { combo: 'shatter', bonus: 0.3, radiusMult: 1.6 }),
      node('mc_icearmor', 'Armatura di Ghiaccio', 'Finché hai uno scudo, chi ti colpisce si Congela.', 'freezeAttacker', { seconds: 1.5 }),
    ]),
    branch('storm', 'Tempesta', '#a78bfa', [
      node('mt_conduct', 'Conduzione', 'La Catena di Fulmini fa 2 salti in più.', 'skillExtra', { slot: 2, extra: 2 }),
      node('mt_siphon', 'Sifone di Mana', 'Ogni uccisione ripristina il 6% del Mana e cura il 2% degli HP.', 'killRestore', { manaPct: 0.06, healPct: 0.02 }),
      node('mt_surge', 'Impulso', 'I critici riducono le ricariche di 0,5s (al massimo ogni 0,5s).', 'critCdr', { reduce: 0.5, cooldown: 0.5 }),
      node('mt_flux', 'Flusso Arcano', 'La Catena ricarica il dardo, che diventa potenziato.', 'castReset', { slot: 2 }),
      node('mt_tempest', 'Tempesta Perpetua', 'Ogni 4° dardo scatena un fulmine a catena.', 'nthChain', { every: 4, jumps: 3, mult: 2 }),
    ]),
  ],
);
