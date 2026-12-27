import { rune, specialization } from './make.js';

export const MAGE_BASE = [
  {
    id: 'arcanebolt', vfx: 'boltArcane', name: 'Dardo Arcano', desc: 'Sfera arcana che esplode sul bersaglio.', unlockLevel: 1, mana: 14, cooldown: 4, shape: 'shot', range: 340, mult: 2, speed: 540, explode: 80, color: '#a78bfa', style: 'bolt', stagger: 30, tags: ['heavy'], ai: 'target',
    variants: [
      rune('blast', 'Deflagrante', 'Esplosione molto più ampia.', { explode: 125 }),
      rune('twin', 'Gemello', 'Tre dardi a ventaglio, ciascuno al 55%.', { count: 3, spread: 0.55, mult: 1.1 }),
      rune('focus', 'Concentrato', '+35% danni, esplosione più stretta.', { mult: 2.7, explode: 55 }),
    ],
  },
  {
    id: 'discharge', vfx: 'arc', name: 'Scarica Elementale', desc: 'Scarica che salta tra i nemici vicini e può tornare una volta su ciascuno, al 50%.', unlockLevel: 6, mana: 20, cooldown: 6, shape: 'leap', range: 330, mult: 1.47, jumps: 3, jumpRange: 180, rebound: 0.5, stagger: 45, tags: ['ignite'], ai: 'target',
    variants: [
      rune('forked', 'Ramificata', '+3 salti.', { jumps: 6 }),
      rune('surge', 'Impetuosa', '+35% danni.', { mult: 2 }),
      rune('charged', 'Carica', 'Stordisce per 0,8s.', { stun: 0.8 }),
    ],
  },
  {
    id: 'shockwave', vfx: 'force', name: 'Onda d’Urto', desc: 'Respinge e stordisce i nemici vicini.', unlockLevel: 4, mana: 18, cooldown: 9, shape: 'area', radius: 145, mult: 1.2, stun: 1.5, push: 70, color: '#c4b5fd', stagger: 40, applies: ['stun'], ai: 'nova',
    variants: [
      rune('wide', 'Ampia', 'Raggio molto maggiore.', { radius: 205 }),
      rune('heavy', 'Pesante', 'Lo stordimento dura 2,5s.', { stun: 2.5 }),
      rune('violent', 'Violenta', '+60% danni.', { mult: 1.9 }),
    ],
  },
  {
    id: 'arcaneshield', vfx: 'auraArcane', name: 'Scudo Arcano', desc: 'Scudo e potere arcano per qualche secondo.', unlockLevel: 2, mana: 25, cooldown: 16,
    shieldPct: 0.3, atkBuff: 0.2, duration: 8, stagger: 25, ai: 'buff', buff: true,
    variants: [
      { id: 'reflect', name: 'Riflettente', desc: '40% di spine finché dura.', thorns: 0.4 },
      { id: 'mending', name: 'Rigenerante', desc: 'Recuperi il 3% degli HP al secondo.', regenPct: 0.03 },
      { id: 'burst', name: 'Esplosivo', desc: 'Al lancio un’esplosione arcana ad area.', burstRadius: 140, burstMult: 1.6 },
    ],
  },
];

export const MAGE_SPECS = [
  ...specialization('pyro', [
    {
      id: 'fireball', vfx: 'boltFire', name: 'Palla di Fuoco', desc: 'Sfera che esplode e Brucia.', mana: 14, cooldown: 4, range: 340, radius: 85, mult: 2.1, speed: 520, stagger: 30, ai: 'target', tags: ['heavy'], applies: ['burn'],
      variants: [
        { id: 'blast', name: 'Deflagrante', desc: 'Esplosione molto più ampia.', radiusMult: 1.5 },
        { id: 'triple', name: 'Triplice', desc: 'Tre sfere a ventaglio, ciascuna al 55%.', count: 3, countMult: 0.55 },
        { id: 'lingering', name: 'Persistente', desc: 'Lascia una pozza di fuoco per 3s.', pool: { duration: 3, interval: 0.5, mult: 0.25 } },
      ],
    },
    {
      id: 'flamewave', vfx: 'cone', name: 'Onda di Fiamme', desc: 'Cono di fuoco che Brucia.', mana: 16, cooldown: 7, shape: 'arc', range: 190, arc: 1.7, mult: 2.2, states: ['burn'], color: '#fb923c', stagger: 35, ai: 'nova',
      variants: [
        rune('inferno', 'Infernale', 'Cono molto più lungo.', { range: 260 }),
        rune('scorch', 'Rovente', '+30% danni.', { mult: 2.9 }),
      ],
    },
    {
      id: 'emberward', vfx: 'auraFire', name: 'Scudo di Brace', desc: 'Barriera che brucia chi ti colpisce.', mana: 22, cooldown: 16, shape: 'area', radius: 110, mult: 0.6, states: ['burn'], shield: 0.22, effect: { duration: 8, mods: { thorns: 0.5 } }, color: '#fb923c', stagger: 10, ai: 'buff', buff: true,
      variants: [
        rune('thick', 'Densa', 'Scudo più grande.', { shield: 0.35 }),
        rune('flare', 'Vampata', 'Spine molto più alte.', { effect: { duration: 8, mods: { thorns: 1 } } }),
      ],
    },
    {
      id: 'combustionburst', vfx: 'novaFire', name: 'Combustione', desc: 'Detona le Bruciature dei nemici vicini.', mana: 24, cooldown: 10, shape: 'blast', range: 360, radius: 130, mult: 1.6, detonate: { state: 'burn', bonus: 1.5 }, color: '#f97316', stagger: 40, tags: ['ignite'], ai: 'cluster',
      variants: [
        rune('chain', 'A Catena', 'Area molto più grande.', { radius: 200 }),
        rune('pyre', 'Rogo', 'Detonazione ancora più forte.', { detonate: { state: 'burn', bonus: 2.3 } }),
      ],
    },
    {
      id: 'meteor', vfx: 'sky', name: 'Meteora', desc: 'Un attimo dopo il lancio una roccia immensa cade sul punto scelto e Brucia.', mana: 36, cooldown: 20, shape: 'blast', range: 420, radius: 150, windup: 0.9, mult: 6.5, states: ['burn'], color: '#ef4444', stagger: 80, tags: ['heavy'], ai: 'cluster',
      variants: [
        rune('cataclysm', 'Cataclisma', 'Cratere molto più ampio.', { radius: 220 }),
        rune('dense', 'Densa', '+30% danni.', { mult: 8.4 }),
      ],
    },
  ]),
  ...specialization('cryo', [
    {
      id: 'icelance', vfx: 'icelance', name: 'Lancia di Gelo', desc: 'Tre lance ravvicinate che trapassano, più forti sui Congelati.', mana: 14, cooldown: 5, shape: 'shot', range: 440, speed: 900, pierce: true, mult: 2, frozenBonus: 0.8, color: '#bae6fd', style: 'ice', stagger: 30, tags: ['heavy'], ai: 'target',
      variants: [
        rune('splinter', 'Scheggiata', 'Tre lance ravvicinate.', { count: 3, spread: 0.12, mult: 0.8 }),
        rune('rime', 'Brinata', 'Congela per 1s.', { freeze: 1 }),
      ],
    },
    {
      id: 'crystalbarrier', vfx: 'parry', name: 'Barriera di Cristallo', desc: 'Parata glaciale che congela chi colpisce.', mana: 16, cooldown: 10, shape: 'parry', window: 0.65, block: 0.7, counter: { mult: 1.2, freeze: 2, shield: 0.08 }, stagger: 45, ai: 'parry', buff: true,
      variants: [
        rune('prism', 'Prisma', 'Congela per 3,5s.', { counter: { mult: 1.2, freeze: 3.5, shield: 0.08 } }),
        rune('glacier', 'Ghiacciaio', 'Blocca l’85%.', { block: 0.85 }),
      ],
    },
    {
      id: 'frostnova', vfx: 'novaFrost', name: 'Nova Glaciale', desc: 'Onda gelida intorno a te che Congela.', mana: 18, cooldown: 9, radius: 145, mult: 1.4, freeze: 2, stagger: 45, ai: 'nova', tags: [], applies: ['frozen'],
      variants: [
        { id: 'wide', name: 'Ampia', desc: 'Raggio molto maggiore.', radiusMult: 1.4 },
        { id: 'glacial', name: 'Glaciale', desc: 'Il congelamento dura 3,5s.', freeze: 3.5 },
        { id: 'shards', name: 'Schegge', desc: 'Lancia 8 schegge tutto intorno.', shards: 8, shardMult: 0.7 },
      ],
    },
    {
      id: 'blizzard', vfx: 'blizzard', name: 'Bufera', desc: 'Zona di gelo che rallenta.', mana: 28, cooldown: 14, shape: 'zone', at: 'target', range: 380, radius: 140, duration: 5, interval: 0.5, mult: 3.4, slow: 0.5, style: 'frost', color: '#7dd3fc', stagger: 30, ai: 'cluster',
      variants: [
        rune('long', 'Perenne', 'Dura 8s.', { duration: 8, mult: 5 }),
        rune('biting', 'Tagliente', '+30% danni.', { mult: 4.4 }),
      ],
    },
    {
      id: 'glacialshatter', vfx: 'glacial', name: 'Frantumazione', desc: 'Detona i nemici Congelati.', mana: 32, cooldown: 16, shape: 'area', radius: 190, mult: 2.4, detonate: { state: 'frozen', bonus: 2 }, color: '#e0f2fe', stagger: 70, tags: ['heavy'], ai: 'nova',
      variants: [
        rune('absolute', 'Assoluta', 'Detonazione ancora più forte.', { detonate: { state: 'frozen', bonus: 3 } }),
        rune('avalanche', 'Valanga', 'Raggio molto maggiore.', { radius: 260 }),
      ],
    },
  ]),
  ...specialization('storm', [
    {
      id: 'chain', vfx: 'arc', name: 'Catena di Fulmini', desc: 'Fulmine che salta tra i nemici.', mana: 20, cooldown: 6, range: 330, mult: 1.8, jumps: 3, jumpRange: 180, stagger: 40, ai: 'target', tags: ['ignite'],
      variants: [
        { id: 'forked', name: 'Ramificata', desc: '+3 salti.', jumps: 3 },
        { id: 'overload', name: 'Sovraccarico', desc: 'Il primo bersaglio subisce il doppio.', firstMult: 2 },
        { id: 'conductive', name: 'Conduttiva', desc: 'Ogni nemico colpito riduce le altre ricariche di 0,4s.', cdrPerHit: 0.4 },
      ],
    },
    {
      id: 'voltstep', vfx: 'volt', name: 'Passo Voltaico', desc: 'Lungo scatto di fuga: la scarica colpisce dove parti.', mana: 14, cooldown: 8, shape: 'blink', distance: 170, radius: 110, mult: 1.8, color: '#a78bfa', stagger: 20, ai: 'escape',
      variants: [
        rune('far', 'Lungo', 'Salti molto più lontano.', { distance: 260 }),
        rune('shock', 'Folgorante', 'Stordisce per 1s.', { stun: 1 }),
      ],
    },
    {
      id: 'overcharge', vfx: 'auraArcane', color: '#a78bfa', name: 'Sovraccarico', desc: 'Lanci più veloce e recuperi Mana.', mana: 0, cooldown: 22, shape: 'none', manaPct: 0.35, effect: { duration: 8, mods: { atkSpeed: 0.3, manaRegen: 4 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('dynamo', 'Dinamo', 'Riduce anche le ricariche di 3s.', { cdr: 3 }),
        rune('surge', 'Picco', 'Più danno finché dura.', { effect: { duration: 8, mods: { atkSpeed: 0.3, manaRegen: 4, damagePct: 0.15 } } }),
      ],
    },
    {
      id: 'balllightning', vfx: 'storm', name: 'Fulmine Globulare', desc: 'Sfera lenta che colpisce più volte.', mana: 30, cooldown: 14, shape: 'zone', at: 'target', range: 360, radius: 100, duration: 3, interval: 0.3, mult: 4.2, style: 'orb', color: '#818cf8', stagger: 40, ai: 'target',
      variants: [
        rune('huge', 'Enorme', 'Sfera molto più grande.', { radius: 145 }),
        rune('dense', 'Instabile', '+30% danni.', { mult: 5.4 }),
      ],
    },
    {
      id: 'iontempest', vfx: 'ionstorm', finale: true, name: 'Tempesta Ionica', desc: 'Tempesta di fulmini che ti segue per 6s.', mana: 40, cooldown: 24, shape: 'zone', at: 'target', range: 400, radius: 200, duration: 6, interval: 0.4, mult: 7, style: 'rain', color: '#a5b4fc', stagger: 70, tags: ['ignite'], ai: 'cluster',
      variants: [
        rune('eye', 'Occhio', 'La tempesta ti segue.', { at: 'hero', follow: true }),
        rune('wrath', 'Ira', '+30% danni.', { mult: 9 }),
      ],
    },
  ]),
];
