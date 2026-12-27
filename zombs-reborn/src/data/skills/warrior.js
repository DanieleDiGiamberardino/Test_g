import { rune, specialization } from './make.js';

// Base: l'ordine è quello della barra iniziale e dei bonus dei Set (indice 0–3).
// `mult` è il danno totale, per il Turbine diviso tra i tick
export const WARRIOR_BASE = [
  {
    id: 'cleave', vfx: 'slash', name: 'Fendente', desc: 'Colpo potente a 360°, tutto intorno a te.', unlockLevel: 1, mana: 12, cooldown: 4, range: 100, arc: 2.4, mult: 2.2, stagger: 30, tags: ['heavy', 'ignite'],
    variants: [
      { id: 'wide', name: 'Ampio', desc: 'Colpisce tutto intorno, a 360°.', arc: Math.PI * 2 },
      { id: 'bleed', name: 'Emorragico', desc: 'Fa sanguinare; l’emorragia si accumula fino a 5 volte.', bleedStacks: 5 },
      { id: 'brutal', name: 'Brutale', desc: 'Critico garantito, ma +1,5s di ricarica.', forceCrit: true, cooldownAdd: 1.5 },
    ],
  },
  {
    id: 'charge', vfx: 'crack', name: 'Carica', desc: 'Scatta sul bersaglio, lo travolge e lo Stordisce per 1,5s.', unlockLevel: 4, mana: 14, cooldown: 7, range: 340, mult: 1.6, stagger: 45, tags: ['breach'],
    variants: [
      { id: 'impact', name: 'Impatto', desc: 'Stordisce i nemici normali per 1,5s.', stun: 1.5, stunRadius: 80, applies: ['stun'] },
      { id: 'explosive', name: 'Esplosiva', desc: 'All’arrivo scatena un’onda d’urto ad area.', explodeRadius: 130, explodeMult: 0.9 },
      { id: 'tactic', name: 'Tattica', desc: 'Ricarica ridotta del 35%.', cooldownMult: 0.65 },
    ],
  },
  {
    id: 'whirlwind', vfx: 'vortex', name: 'Turbine', desc: 'Ruoti la spada colpendo i nemici vicini.', unlockLevel: 2, mana: 24, cooldown: 9, radius: 135, mult: 1.9, duration: 1.5, ticks: 3, stagger: 40, tags: ['heavy'],
    variants: [
      { id: 'vortex', name: 'Vortice', desc: 'Attira i nemici vicini (non i boss).', pull: true },
      { id: 'unstoppable', name: 'Inarrestabile', desc: '+35% velocità di movimento mentre giri.', speedPct: 0.35 },
      { id: 'frenzy', name: 'Frenetico', desc: 'Tick doppi e +30% danno totale, ma +40% costo Mana.', ticks: 6, damageMult: 1.3, manaMult: 1.4 },
    ],
  },
  {
    id: 'warcry', vfx: 'auraWar', name: 'Grido di Guerra', desc: 'Ti curi e aumenti l’Attacco per qualche secondo (in squadra anche agli alleati vicini).', unlockLevel: 6, mana: 30, cooldown: 18, healPct: 0.3, atkBuff: 0.3, duration: 8, markRadius: 170, stagger: 25, applies: ['mark'], ai: 'buff', buff: true,
    variants: [
      { id: 'fury', name: 'Furia', desc: 'Ancora più Attacco e +25% velocità d’attacco.', atkBuff: 0.15, atkSpeed: 0.25 },
      { id: 'bastion', name: 'Bastione', desc: 'Scudo pari al 20% degli HP e 30% di spine.', shieldPct: 0.2, thorns: 0.3 },
      { id: 'hunt', name: 'Caccia', desc: 'Ripristina il 50% del Mana e +20% velocità.', manaPct: 0.5, speedPct: 0.2 },
    ],
  },
];

export const WARRIOR_SPECS = [
  ...specialization('berserker', [
    {
      id: 'ragingrend', vfx: 'slash', color: '#e11d48', name: 'Lacerazione Furiosa', desc: 'Fendenti selvaggi che fanno sanguinare.', mana: 14, cooldown: 6, shape: 'arc', range: 110, arc: 2.6, mult: 2, bleed: 3, stagger: 30, tags: ['heavy'], ai: 'melee',
      variants: [
        rune('deep', 'Profonda', 'L’emorragia si accumula fino a 5.', { bleed: 5 }),
        rune('reap', 'Mietitrice', 'Colpisce a 360°.', { arc: Math.PI * 2 }),
      ],
    },
    {
      id: 'riposte', vfx: 'parry', name: 'Parata di Risposta', desc: 'Parata breve con contrattacco critico.', mana: 10, cooldown: 7, shape: 'parry', window: 0.5, block: 0.5, counter: { mult: 1.8, crit: true }, stagger: 30, ai: 'parry', buff: true,
      variants: [
        rune('edge', 'Affilata', 'Contrattacco +35%.', { counter: { mult: 2.45, crit: true } }),
        rune('patient', 'Paziente', 'La guardia dura 0,65s.', { window: 0.65 }),
      ],
    },
    {
      id: 'bloodthirst', vfx: 'novaBlood', color: '#be123c', name: 'Sete di Sangue', desc: 'Morso d’acciaio che ti cura col danno, di più sui sanguinanti.', mana: 20, cooldown: 10, shape: 'area', radius: 120, mult: 1.8, leech: 0.12, bleedLeech: 0.12, heal: 0.06, stagger: 25, ai: 'heal',
      variants: [
        rune('glutton', 'Vorace', 'Cura molto di più dal danno.', { leech: 0.2, bleedLeech: 0.2 }),
        rune('frenzied', 'Famelica', '-30% ricarica.', {}, { cooldownMult: 0.7 }),
      ],
    },
    {
      id: 'brutalleap', vfx: 'crack', name: 'Salto Brutale', desc: 'Piombi sul bersaglio colpendo tutti attorno.', mana: 22, cooldown: 10, shape: 'dash', range: 360, radius: 100, mult: 3, stagger: 45, tags: ['heavy'], ai: 'target',
      variants: [
        rune('quake', 'Sismico', 'Stordisce per 1,2s.', { stun: 1.2 }),
        rune('crater', 'Cratere', 'Impatto molto più ampio.', { radius: 150 }),
      ],
    },
    {
      id: 'carnagestrike', vfx: 'carnage', name: 'Carneficina', desc: 'Esecuzione devastante sotto il 50% HP. Se uccide, la ricarica si dimezza.', mana: 30, cooldown: 16, shape: 'arc', range: 125, arc: 2.8, mult: 5, killRefund: 0.5, execute: { threshold: 0.35, bonus: 1 }, stagger: 50, tags: ['heavy', 'ignite'], ai: 'melee',
      variants: [
        rune('massacre', 'Massacro', 'Esegue già sotto il 50% HP.', { execute: { threshold: 0.5, bonus: 0.8 } }),
        rune('harvest', 'Raccolto', 'Ti cura il 15% del danno.', { leech: 0.15 }),
      ],
    },
  ]),
  ...specialization('bulwark', [
    {
      id: 'shieldslam', vfx: 'slam', name: 'Schianto di Scudo', desc: 'Colpo frontale che scala su Attacco e Difesa.', mana: 12, cooldown: 5, shape: 'arc', range: 105, arc: 2, mult: 1.8, defScale: 2.5, stagger: 40, tags: ['heavy', 'breach'], ai: 'melee',
      variants: [
        rune('concuss', 'Stordente', 'Stordisce per 1s.', { stun: 1 }),
        rune('weight', 'Massiccio', 'Scala ancora di più sulla Difesa.', { defScale: 4 }),
      ],
    },
    {
      id: 'steelguard', vfx: 'parry', name: 'Guardia d’Acciaio', desc: 'Parata pesante con contrattacco e grande Stagger.', mana: 18, cooldown: 11, shape: 'parry', window: 0.8, block: 0.85, counter: { mult: 1.6, stun: 1 }, stagger: 90, ai: 'parry', buff: true,
      variants: [
        rune('wallbreak', 'Sfondamura', 'Stagger ancora più alto.', { stagger: 120 }),
        rune('retort', 'Ritorsione', 'Contrattacco +50%.', { counter: { mult: 2.4, stun: 1 } }),
      ],
    },
    {
      id: 'ironwall', vfx: 'auraIron', color: '#94a3b8', name: 'Muro di Ferro', desc: 'Più Difesa, uno scudo e spine.', mana: 24, cooldown: 18, shape: 'none', shield: 0.18, effect: { duration: 8, mods: { defensePct: 0.4, thorns: 0.25 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('spiked', 'Chiodato', 'Spine molto più alte.', { effect: { duration: 8, mods: { defensePct: 0.3, thorns: 0.6 } } }),
        rune('fortress', 'Fortezza', 'Scudo più grande.', { shield: 0.3 }),
      ],
    },
    {
      id: 'taunt', vfx: 'novaShout', color: '#fb923c', name: 'Provocazione', desc: 'Attiri i nemici e riduci il loro danno.', mana: 16, cooldown: 14, shape: 'area', radius: 230, mult: 0.6, pull: true, weaken: { pct: 0.25, duration: 6 }, stagger: 20, ai: 'nova',
      variants: [
        rune('mock', 'Scherno', 'Nemici indeboliti del 35%.', { weaken: { pct: 0.35, duration: 6 } }),
        rune('rally', 'Raduno', 'Ti dà anche uno scudo.', { shield: 0.15 }),
      ],
    },
    {
      id: 'unbreakable', vfx: 'bastion', name: 'Bastione Inespugnabile', desc: 'Uno scudo che dopo 2,5s esplode attorno a te e Stordisce per 2s: più danni ha fermato, più è forte (fino a +60%).', mana: 34, cooldown: 24, shape: 'bastion', windup: 2.5, absorb: 0.6, radius: 180, mult: 4, stun: 2, shield: 0.25, stagger: 70, tags: ['heavy'], ai: 'nova',
      variants: [
        rune('citadel', 'Cittadella', 'Scudo molto più grande.', { shield: 0.4 }),
        rune('shatter', 'Deflagrante', '+35% danni.', { mult: 5.4 }),
      ],
    },
  ]),
  ...specialization('warlord', [
    {
      id: 'coordinated', vfx: 'slash', color: '#60a5fa', name: 'Assalto Coordinato', desc: 'Colpo che detona i Marchi.', mana: 14, cooldown: 6, shape: 'arc', range: 110, arc: 2.4, mult: 1.9, detonate: { state: 'mark', bonus: 1.2 }, stagger: 30, tags: ['breach'], ai: 'melee',
      variants: [
        rune('opening', 'Apertura', 'Marchia chi non lo è.', { states: ['mark'] }),
        rune('allout', 'Totale', 'Colpisce a 360°.', { arc: Math.PI * 2 }),
      ],
    },
    {
      id: 'tacticalparry', vfx: 'parry', name: 'Parata Tattica', desc: 'Parata che taglia le ricariche.', mana: 10, cooldown: 9, shape: 'parry', window: 0.6, block: 0.6, counter: { mult: 1, cdr: 2 }, stagger: 40, ai: 'parry', buff: true,
      variants: [
        rune('drill', 'Addestrata', 'Ricariche -3,5s.', { counter: { mult: 1, cdr: 3.5 } }),
        rune('cover', 'Copertura', 'Blocca il 75%.', { block: 0.75 }),
      ],
    },
    {
      id: 'warbanner', vfx: 'banner', name: 'Stendardo di Guerra', desc: 'Pianti uno stendardo: Attacco e Velocità finché ci resti.', mana: 26, cooldown: 20, shape: 'zone', at: 'hero', radius: 150, color: '#f87171', duration: 10, interval: 0.5, aura: { mods: { damagePct: 0.18, atkSpeed: 0.15 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('wide', 'Ampio', 'Area molto più grande.', { radius: 230 }),
        rune('zeal', 'Fervente', 'Bonus più alti.', { aura: { mods: { damagePct: 0.25, atkSpeed: 0.2 } } }),
      ],
    },
    {
      id: 'resoundingshout', vfx: 'novaShout', name: 'Urlo Rimbombante', desc: 'Riduce Difesa e danno dei nemici vicini.', mana: 22, cooldown: 13, shape: 'area', radius: 200, mult: 1.4, weaken: { pct: 0.2, duration: 6 }, sunder: 6, stagger: 35, ai: 'nova',
      variants: [
        rune('deafen', 'Assordante', 'Stordisce per 1s.', { stun: 1 }),
        rune('echo', 'Eco', 'Raggio molto maggiore.', { radius: 290 }),
      ],
    },
    {
      id: 'chargeorder', vfx: 'cavalry', name: 'Ordine di Carica', desc: 'Tre cavalieri spettrali travolgono i nemici in linea. Ricariche -6s; tu e gli alleati vicini siete più forti e veloci per 6s.', mana: 28, cooldown: 26, shape: 'cavalry', range: 420, speed: 620, size: 30, count: 3, lane: 30, mult: 1, color: '#93c5fd', cdr: 4, effect: { duration: 6, mods: { speedPct: 0.2, damagePct: 0.15 } }, stagger: 40, ai: 'buff', buff: true,
      variants: [
        rune('march', 'Marcia Forzata', 'Ricariche -6s.', { cdr: 6 }),
        rune('glory', 'Gloria', 'Danno molto più alto.', { effect: { duration: 8, mods: { speedPct: 0.2, damagePct: 0.25 } } }),
      ],
    },
  ]),
];
