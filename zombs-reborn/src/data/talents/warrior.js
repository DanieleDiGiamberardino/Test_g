import { node, branch, buildTree } from './index.js';

export const WARRIOR_TREE = buildTree(
  node('wa_root', 'Slancio', 'Dopo un’abilità il prossimo attacco base fa +50% danni.', 'empower', { bonus: 0.5 }),
  [
    branch('berserker', 'Berserker', '#f87171', [
      node('wa_lacerate', 'Lacerazione', 'Gli attacchi base hanno il 30% di far sanguinare.', 'basicBleed', { chance: 0.3 }),
      node('wa_thirst', 'Sete di Sangue', 'I critici ti curano il 3% degli HP (al massimo ogni secondo).', 'critHeal', { pct: 0.03, cooldown: 1 }),
      node('wa_execute', 'Esecutore', '+40% danni ai nemici sotto il 35% HP.', 'execute', { threshold: 0.35, bonus: 0.4 }),
      node('wa_corpse', 'Corpi Esplosivi', 'I nemici che muoiono sanguinando esplodono.', 'killBlast', { state: 'bleed', radius: 90, mult: 1.5 }),
      node('wa_carnage', 'Carneficina', 'I critici fanno sanguinare (fino a 3 volte). Contro i sanguinanti: +25% danni e curi il 4% del danno.', 'carnage', { stacks: 3, bonus: 0.25, healPct: 0.04 }),
    ]),
    branch('bulwark', 'Baluardo', '#60a5fa', [
      node('wb_stand', 'Ultima Difesa', 'Sotto il 35% HP: scudo e Rubavita raddoppiato (almeno 5%) per 6s, ogni 30s.', 'lastStand', { threshold: 0.35, shieldPct: 0.25, duration: 6, cooldown: 30, minLifesteal: 0.05, lifestealMult: 2 }),
      node('wb_thorns', 'Scudo Chiodato', 'Finché hai uno scudo, chi ti colpisce subisce il 120% del tuo Attacco.', 'shieldReflect', { mult: 1.2 }),
      node('wb_bash', 'Colpo Stordente', 'Ogni 4° attacco base Stordisce per 1,2s (non i boss).', 'nthStun', { every: 4, seconds: 1.2 }),
      node('wb_taunt', 'Provocazione', 'Il Grido attira i nemici vicini e ti dà uno scudo del 12% degli HP.', 'castShield', { slot: 3, pct: 0.12, duration: 6, pull: 230 }),
      node('wb_bastion', 'Bastione Esplosivo', 'Quando un tuo scudo finisce o si rompe, esplode e Stordisce.', 'shieldBurst', { radius: 140, mult: 2.2, stun: 1.5 }),
    ]),
    branch('warlord', 'Condottiero', '#facc15', [
      node('wc_reflexes', 'Riflessi', 'I critici riducono le ricariche di 0,5s (al massimo ogni 0,5s).', 'critCdr', { reduce: 0.5, cooldown: 0.5 }),
      node('wc_momentum', 'Slancio di Guerra', 'Durante il Grido ogni uccisione lo prolunga di 1s (massimo +6s).', 'buffExtend', { seconds: 1, max: 6 }),
      node('wc_inertia', 'Inerzia', 'La Carica ricarica l’attacco base, che colpisce a 360°.', 'chargeReset'),
      node('wc_tactics', 'Tattica di Squadra', 'Le Detonazioni delle Combo fanno +40% danni.', 'comboBoost', { bonus: 0.4 }),
      node('wc_command', 'Signore della Guerra', 'Il Grido dimezza le ricariche delle altre abilità.', 'ultimateCdr', { mult: 0.5 }),
    ]),
  ],
);
