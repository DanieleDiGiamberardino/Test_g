import { node, branch, buildTree } from './index.js';

export const CLERIC_TREE = buildTree(
  node('cl_root', 'Zelo', 'Dopo un’abilità il prossimo lampo fa +50% danni.', 'empower', { bonus: 0.5 }),
  [
    branch('inquisitor', 'Inquisitore', '#f87171', [
      node('ci_brand', 'Marchio Sacro', 'I lampi hanno il 25% di Marchiare.', 'basicState', { state: 'mark', chance: 0.25 }),
      node('ci_condemn', 'Condanna', 'Contro i nemici Consacrati o Marchiati: +20% danni, e curi il 3% del danno.', 'stateBonus', { states: ['consecrated', 'mark'], bonus: 0.2, healPct: 0.03 }),
      node('ci_verdict', 'Verdetto', '+40% danni ai nemici sotto il 35% HP.', 'execute', { threshold: 0.35, bonus: 0.4 }),
      node('ci_wrathhammer', 'Martello Furente', 'Il Martello Sacro Stordisce per 1s.', 'skillStun', { slot: 0, seconds: 1 }),
      node('ci_judgement', 'Doppio Giudizio', 'Il Martello chiama un secondo colpo dal cielo sul bersaglio.', 'echoStrike', { slot: 0, delay: 0.6, radius: 100, mult: 1.4 }),
    ]),
    branch('priest', 'Sacerdote', '#4ade80', [
      node('cs_mercy', 'Misericordia', 'Ogni uccisione ti cura il 4% degli HP.', 'killRestore', { healPct: 0.04 }),
      node('cs_ward', 'Cura Protettiva', 'L’Onda Curativa dà uno scudo del 12% degli HP.', 'castShield', { slot: 2, pct: 0.12, duration: 6 }),
      node('cs_miracle', 'Miracolo', 'Sotto il 35% HP: grande scudo per 6s, ogni 30s.', 'lastStand', { threshold: 0.35, shieldPct: 0.3, duration: 6, cooldown: 30 }),
      node('cs_grace', 'Grazia', 'I critici riducono le ricariche di 0,5s (al massimo ogni 0,5s).', 'critCdr', { reduce: 0.5, cooldown: 0.5 }),
      node('cs_overflow', 'Grazia Traboccante', 'Le cure in eccesso diventano scudo (fino al 30% degli HP).', 'overheal', { cap: 0.3, duration: 8 }),
    ]),
    branch('herald', 'Araldo', '#facc15', [
      node('ch_lasting', 'Suolo Duraturo', 'Il Cerchio Consacrato dura il 50% in più.', 'areaDuration', { slot: 1, mult: 1.5 }),
      node('ch_font', 'Fonte Sacra', 'Dentro il tuo Cerchio recuperi il 2% del Mana a ogni impulso.', 'areaMana', { slot: 1, pct: 0.02 }),
      node('ch_devotion', 'Devozione', 'Durante la Benedizione ogni uccisione la prolunga di 1s (massimo +6s).', 'buffExtend', { seconds: 1, max: 6 }),
      node('ch_wrath', 'Ira Divina', 'I nemici che muoiono Consacrati esplodono.', 'killBlast', { state: 'consecrated', radius: 100, mult: 1.5 }),
      node('ch_wandering', 'Cerchio Errante', 'Il Cerchio Consacrato ti segue.', 'followArea', { slot: 1 }),
    ]),
  ],
);
