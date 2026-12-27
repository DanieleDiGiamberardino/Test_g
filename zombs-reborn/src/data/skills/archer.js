import { rune, specialization } from './make.js';

export const ARCHER_BASE = [
  {
    id: 'rapidshot', vfx: 'arrow', name: 'Tiro Rapido', desc: 'Raffica di frecce che Marchia.', unlockLevel: 1, mana: 10, cooldown: 4,
    range: 340, mult: 0.62, count: 4, speed: 800, stagger: 30, ai: 'target', tags: [], applies: ['mark'],
    variants: [
      { id: 'volley', name: 'Raffica', desc: '+2 frecce.', extra: 2 },
      { id: 'fan', name: 'Ventaglio', desc: '6 frecce aperte a ventaglio.', extra: 2, spread: 0.9 },
      { id: 'stalker', name: 'Cacciatore', desc: '+40% danni ai nemici già Marchiati.', markedBonus: 0.4 },
    ],
  },
  {
    id: 'pierce', vfx: 'heavyarrow', name: 'Freccia Perforante', desc: 'Freccia pesante che trapassa tutti.', unlockLevel: 6, mana: 16, cooldown: 6,
    range: 440, mult: 2.3, speed: 900, stagger: 45, ai: 'target', tags: ['ignite', 'heavy'],
    variants: [
      { id: 'weighty', name: 'Pesante', desc: '+35% danni, punta più larga.', damageMult: 1.35, size: 16 },
      { id: 'twin', name: 'Gemello', desc: 'Due frecce affiancate, ciascuna al 70%.', count: 2, countMult: 0.7 },
      { id: 'rend', name: 'Squarciante', desc: 'Fa sanguinare fino a 3 volte.', bleedStacks: 3 },
    ],
  },
  {
    id: 'rain', vfx: 'rainFire', name: 'Pioggia di Frecce', desc: 'Frecce dal cielo sul bersaglio.', unlockLevel: 2, mana: 22, cooldown: 9,
    range: 380, radius: 120, mult: 2.3, duration: 2.5, interval: 0.5, stagger: 40, ai: 'cluster', tags: [],
    variants: [
      { id: 'fire', name: 'Incendiaria', desc: 'Le frecce Bruciano.', applies: ['burn'] },
      { id: 'dense', name: 'Fitta', desc: '+35% danni.', damageMult: 1.35 },
      { id: 'snare', name: 'Rallentante', desc: 'I nemici sotto la pioggia sono rallentati.', slow: 0.5 },
    ],
  },
  {
    id: 'leap', vfx: 'auraHaste', name: 'Balzo all’Indietro', desc: 'Salti indietro e tiri più veloce.', unlockLevel: 4, mana: 14, cooldown: 10,
    distance: 190, atkBuff: 0.2, duration: 6, stagger: 25, ai: 'escape', buff: true,
    variants: [
      { id: 'evasive', name: 'Evasivo', desc: 'Atterri con uno scudo del 20% degli HP.', shieldPct: 0.2 },
      { id: 'trap', name: 'Trappola', desc: 'Lasci una trappola che ferisce e Stordisce.', trap: { radius: 80, mult: 1.6, stun: 2 } },
      { id: 'assault', name: 'Offensivo', desc: 'Atterrando scocchi 7 frecce, +25% velocità d’attacco.', arrows: 7, arrowMult: 0.7, atkSpeed: 0.25 },
    ],
  },
];

const ARROW = { shape: 'shot', style: 'arrow', speed: 850, range: 400, color: '#e2e8f0' };

export const ARCHER_SPECS = [
  ...specialization('sniper', [
    {
      ...ARROW, id: 'chargedshot', vfx: 'heavyarrow', name: 'Colpo Caricato', desc: 'Tendi l’arco per 0,35s: freccia pesante, più forte da lontano, che spezza la Difesa.', mana: 14, cooldown: 6, range: 480, speed: 1000, size: 14, pierce: true, charge: 0.35, mult: 3.2, far: { distance: 220, bonus: 0.4 }, stagger: 40, tags: ['heavy'], ai: 'target',
      variants: [
        rune('siege', 'D’Assedio', 'Spezza la Difesa per 5s.', { sunder: 5 }),
        rune('horizon', 'Orizzonte', 'Bonus distanza +70%.', { far: { distance: 220, bonus: 0.7 } }),
      ],
    },
    {
      id: 'shadowstep', vfx: 'parry', name: 'Passo d’Ombra', desc: 'Parata elusiva: il tiro seguente è critico.', mana: 10, cooldown: 9, shape: 'parry', window: 0.55, block: 0.75, counter: { mult: 1, empower: true }, stagger: 30, ai: 'parry', buff: true,
      variants: [
        rune('veil', 'Velo', 'La guardia dura 0,7s.', { window: 0.7 }),
        rune('fang', 'Zanna', 'Contrattacco doppio.', { counter: { mult: 2, empower: true } }),
      ],
    },
    {
      ...ARROW, id: 'huntersmark', vfx: 'arrow', name: 'Marchio del Cacciatore', desc: 'Il bersaglio subisce più danno critico.', mana: 16, cooldown: 12, mult: 0.8, hunted: { pct: 0.35, duration: 8 }, states: ['mark'], color: '#f472b6', stagger: 20, ai: 'target',
      variants: [
        rune('prey', 'Preda', '+55% danno critico.', { hunted: { pct: 0.55, duration: 8 } }),
        rune('pack', 'Branco', 'La freccia trapassa e marchia tutti.', { pierce: true }),
      ],
    },
    {
      ...ARROW, id: 'executeshot', vfx: 'heavyarrow', name: 'Freccia Esecutrice', desc: 'Micidiale sui feriti.', mana: 22, cooldown: 10, speed: 950, mult: 2.8, execute: { threshold: 0.4, bonus: 1 }, color: '#f87171', stagger: 40, tags: ['ignite'], ai: 'target',
      variants: [
        rune('mercy', 'Spietata', 'Colpisce sotto il 55% HP.', { execute: { threshold: 0.55, bonus: 0.8 } }),
        rune('drink', 'Predatrice', 'Ti cura il 15% del danno.', { leech: 0.15 }),
      ],
    },
    {
      ...ARROW, id: 'deadshot', vfx: 'deadshot', trail: true, hitVfx: 'pierced', name: 'Tiro Mortale', desc: 'Prendi la mira per 0,6s, poi una linea che trapassa tutto.', mana: 34, cooldown: 20, range: 560, speed: 1100, size: 20, pierce: true, charge: 0.6, mult: 5.55, color: '#fde68a', stagger: 90, tags: ['heavy', 'breach'], ai: 'target',
      variants: [
        rune('rail', 'Ferrea', '+30% danni.', { mult: 7.2 }),
        rune('trident', 'Tridente', 'Tre linee al 55%.', { count: 3, spread: 0.3, mult: 3.05 }),
      ],
    },
  ]),
  ...specialization('ranger', [
    {
      ...ARROW, id: 'venomvolley', vfx: 'arrow', name: 'Raffica Velenosa', desc: 'Frecce avvelenate che si accumulano.', mana: 14, cooldown: 6, count: 3, spread: 0.2, mult: 0.6, bleed: 5, color: '#84cc16', stagger: 25, ai: 'target',
      variants: [
        rune('toxic', 'Tossica', 'Due frecce in più.', { count: 5 }),
        rune('spread', 'Diffusa', 'Le frecce trapassano.', { pierce: true, spread: 0.7 }),
      ],
    },
    {
      id: 'reactivedodge', vfx: 'parry', name: 'Schivata Reattiva', desc: 'Parata agile con contrattacco e piccola cura.', mana: 10, cooldown: 8, shape: 'parry', window: 0.5, block: 0.6, counter: { mult: 1.4, heal: 0.05 }, stagger: 30, ai: 'parry', buff: true,
      variants: [
        rune('salve', 'Balsamo', 'Cura il 10% degli HP.', { counter: { mult: 1.4, heal: 0.1 } }),
        rune('nimble', 'Lesta', 'La guardia dura 0,65s.', { window: 0.65 }),
      ],
    },
    {
      id: 'blasttrap', vfx: 'mine', name: 'Trappola Esplosiva', desc: 'Trappola che esplode al passaggio e Stordisce per 2s.', mana: 20, cooldown: 12, shape: 'trap', radius: 100, mult: 2.6, stun: 2, color: '#f97316', stagger: 40, ai: 'nova',
      variants: [
        rune('wide', 'Ampia', 'Raggio molto maggiore.', { radius: 150 }),
        rune('mortar', 'Carica Pesante', '+35% danni.', { mult: 3.5 }),
      ],
    },
    {
      ...ARROW, id: 'movingvolley', vfx: 'arrow', name: 'Tiro in Movimento', desc: 'Raffica mentre corri più veloce.', mana: 18, cooldown: 11, count: 6, spread: 0.6, mult: 0.55, effect: { duration: 5, mods: { speedPct: 0.3 } }, stagger: 25, ai: 'target', buff: true,
      variants: [
        rune('sprint', 'Scattante', '+50% velocità.', { effect: { duration: 5, mods: { speedPct: 0.5 } } }),
        rune('storm', 'Nutrita', '9 frecce.', { count: 9 }),
      ],
    },
    {
      id: 'hunternet', vfx: 'huntnet', name: 'Rete del Cacciatore', desc: 'Blocca interi branchi.', mana: 30, cooldown: 22, shape: 'blast', range: 380, radius: 170, mult: 2.2, stun: 3, slow: 4, color: '#a3e635', stagger: 60, ai: 'cluster',
      variants: [
        rune('barbed', 'Spinata', 'Fa sanguinare fino a 4.', { bleed: 4 }),
        rune('vast', 'Vasta', 'Raggio molto maggiore.', { radius: 250 }),
      ],
    },
  ]),
  ...specialization('volley', [
    {
      ...ARROW, id: 'arrowfan', vfx: 'arrow', name: 'Ventaglio di Frecce', desc: 'Cono di frecce.', mana: 14, cooldown: 6, count: 7, spread: 1.2, mult: 0.55, range: 320, stagger: 30, ai: 'target',
      variants: [
        rune('dense', 'Fitto', '10 frecce.', { count: 10 }),
        rune('barbed', 'Uncinato', 'Fa sanguinare.', { bleed: 3 }),
      ],
    },
    {
      id: 'bowfrenzy', vfx: 'auraHaste', color: '#22c55e', name: 'Frenesia dell’Arco', desc: 'Picco di velocità d’attacco.', mana: 18, cooldown: 18, shape: 'none', effect: { duration: 7, mods: { atkSpeed: 0.45 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('wild', 'Sfrenata', '+65% velocità.', { effect: { duration: 6, mods: { atkSpeed: 0.65 } } }),
        rune('keen', 'Acuta', 'Aggiunge Critico.', { effect: { duration: 7, mods: { atkSpeed: 0.45, crit: 0.12 } } }),
      ],
    },
    {
      ...ARROW, id: 'seekers', vfx: 'arrow', name: 'Frecce a Ricerca', desc: 'Frecce che inseguono più bersagli.', mana: 20, cooldown: 9, seek: 5, mult: 0.9, color: '#67e8f9', stagger: 35, ai: 'target',
      variants: [
        rune('swarm', 'Sciame', '8 frecce.', { seek: 8 }),
        rune('heavy', 'Pesanti', '+40% danni.', { mult: 1.25 }),
      ],
    },
    {
      id: 'endlessrain', vfx: 'rainMire', name: 'Pioggia Incessante', desc: 'Pioggia prolungata su una vasta area.', mana: 30, cooldown: 16, shape: 'zone', at: 'target', range: 400, radius: 160, duration: 6, interval: 0.4, mult: 4.8, style: 'rain', color: '#86efac', stagger: 35, ai: 'cluster',
      variants: [
        rune('tar', 'Pece', 'Rallenta.', { slow: 0.5 }),
        rune('flame', 'Fiammante', 'Brucia.', { states: ['burn'] }),
      ],
    },
    {
      id: 'steeldeluge', vfx: 'deluge', finale: true, name: 'Diluvio d’Acciaio', desc: 'Scarica continua attorno a te.', mana: 40, cooldown: 24, shape: 'zone', at: 'hero', follow: true, radius: 210, duration: 5, interval: 0.25, mult: 7.5, style: 'rain', color: '#86efac', stagger: 70, ai: 'nova', buff: true,
      variants: [
        rune('long', 'Infinito', 'Dura 7s.', { duration: 7, mult: 10 }),
        rune('razor', 'Rasoio', 'Fa sanguinare.', { bleed: 3 }),
      ],
    },
  ]),
];
