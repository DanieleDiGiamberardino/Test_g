import { node, branch, buildTree } from './index.js';

export const ARCHER_TREE = buildTree(
  node('ar_root', 'Occhio Fermo', 'Dopo un’abilità la prossima freccia fa +50% danni.', 'empower', { bonus: 0.5 }),
  [
    branch('sniper', 'Cecchino', '#f472b6', [
      node('as_mark', 'Punta Marchiante', 'Le frecce hanno il 25% di Marchiare.', 'basicState', { state: 'mark', chance: 0.25 }),
      node('as_predator', 'Predatore', '+30% danni ai nemici Marchiati.', 'stateBonus', { states: ['mark'], bonus: 0.3 }),
      node('as_giant', 'Cacciatore di Giganti', '+30% danni ai boss colpiti da lontano.', 'farBoss', { distance: 200, bonus: 0.3 }),
      node('as_finisher', 'Colpo di Grazia', '+40% danni ai nemici sotto il 35% HP.', 'execute', { threshold: 0.35, bonus: 0.4 }),
      node('as_impale', 'Tiro Trapassante', 'I critici su bersagli lontani trafiggono chi sta dietro.', 'critPierce', { distance: 180, range: 240, mult: 0.9 }),
    ]),
    branch('ranger', 'Esploratore', '#4ade80', [
      node('ae_step', 'Passo Rapido', 'Il Balzo ricarica l’arco, con freccia potenziata.', 'castReset', { slot: 3 }),
      node('ae_snare', 'Tagliola', 'Il Balzo lascia una trappola che Stordisce.', 'castTrap', { slot: 3, radius: 80, mult: 1.4, stun: 1.5 }),
      node('ae_dodge', 'Schivata', 'Dopo il Balzo subisci il 40% di danni in meno per 3s.', 'castGuard', { slot: 3, reduce: 0.4, duration: 3 }),
      node('ae_forage', 'Cacciagione', 'Ogni uccisione ti cura il 3% degli HP.', 'killRestore', { healPct: 0.03 }),
      node('ae_endless', 'Caccia Infinita', 'Ogni uccisione riduce di 1,5s la ricarica del Balzo.', 'killCdr', { slot: 3, seconds: 1.5 }),
    ]),
    branch('volley', 'Tempesta di Frecce', '#facc15', [
      node('at_blast', 'Freccia Esplosiva', 'Ogni 3ª freccia esplode ad area.', 'nth', { every: 3, radius: 90, mult: 0.9 }),
      node('at_quiver', 'Faretra Doppia', 'Il Tiro Rapido scocca 2 frecce in più.', 'skillExtra', { slot: 0, extra: 2 }),
      node('at_frenzy', 'Frenesia', 'Dopo un’uccisione tiri il 20% più in fretta per 3s.', 'killHaste', { duration: 3, atkSpeed: 0.2 }),
      node('at_crowd', 'Grandine', '+25% danni ai nemici in un gruppo di almeno 3.', 'crowd', { radius: 110, count: 3, bonus: 0.25 }),
      node('at_fan', 'Raffica', 'Ogni 4° attacco è un ventaglio di frecce.', 'nthVolley', { every: 4, count: 4, spread: 0.9, mult: 0.6 }),
    ]),
  ],
);
