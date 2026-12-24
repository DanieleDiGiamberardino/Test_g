// Una riga ogni 5 livelli, un talento su due: solo meccaniche, niente stat piatte
export const TALENT_TUNING = {
  momentum: { bonus: 1 },
  shockwave: { every: 3, radius: 120, mult: 0.8 },
  laceration: { chance: 0.25 },
  reflexes: { reduce: 0.5, cooldown: 0.5 },
  lastStand: { threshold: 0.35, shieldPct: 0.25, duration: 6, cooldown: 30, minLifesteal: 0.05, lifestealMult: 2 },
  secondWind: { healPct: 0.04 },
  corpseBlast: { radius: 90, attackMult: 1.5 },
  executioner: { threshold: 0.35, bonus: 0.4 },
  inertia: {},
  warMomentum: { seconds: 1, max: 6 },
  warlord: { cooldownMult: 0.5 },
  bloodFury: { bonus: 0.25, healPct: 0.03 },
};

const talent = (id, name, desc) => ({ id, name, desc });

export const TALENT_ROWS = [
  { id: 'r5', level: 5, options: [
    talent('momentum', 'Slancio', 'Dopo un’abilità il prossimo attacco base fa +100% danni.'),
    talent('shockwave', 'Onda d’Urto', 'Ogni 3° attacco base lancia un’onda tutto intorno.'),
  ] },
  { id: 'r10', level: 10, options: [
    talent('laceration', 'Lacerazione', 'Gli attacchi base hanno il 25% di far sanguinare.'),
    talent('reflexes', 'Riflessi', 'I critici riducono le ricariche di 0,5s (al massimo ogni 0,5s).'),
  ] },
  { id: 'r15', level: 15, options: [
    talent('lastStand', 'Ultima Difesa', 'Sotto il 35% HP: scudo e Rubavita raddoppiato (almeno 5%) per 6s, ogni 30s.'),
    talent('secondWind', 'Secondo Fiato', 'Ogni uccisione ti cura il 4% degli HP.'),
  ] },
  { id: 'r20', level: 20, options: [
    talent('corpseBlast', 'Corpi Esplosivi', 'I nemici che muoiono sanguinando esplodono.'),
    talent('executioner', 'Esecutore', '+40% danni ai nemici sotto il 35% HP.'),
  ] },
  { id: 'r25', level: 25, options: [
    talent('inertia', 'Inerzia', 'La Carica ricarica l’attacco base, che colpisce a 360°.'),
    talent('warMomentum', 'Slancio di Guerra', 'Durante il Grido ogni uccisione lo prolunga di 1s (massimo +6s).'),
  ] },
  { id: 'r30', level: 30, options: [
    talent('warlord', 'Signore della Guerra', 'Il Grido dimezza le ricariche delle altre abilità.'),
    talent('bloodFury', 'Furia Sanguinaria', 'Contro i nemici sanguinanti: +25% danni, e curi il 3% del danno.'),
  ] },
];

export function getTalentResetCost(level) {
  return 50 + 10 * level;
}
