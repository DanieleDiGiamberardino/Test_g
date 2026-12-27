import { rune, specialization } from './make.js';

export const CLERIC_BASE = [
  {
    id: 'hammer', vfx: 'bolt', name: 'Martello Sacro', desc: 'Martello celeste che trapassa i nemici, torna indietro e li colpisce di nuovo.', unlockLevel: 2, mana: 14, cooldown: 5,
    range: 240, radius: 75, mult: 2.3, speed: 560, stagger: 30, ai: 'target', tags: ['heavy', 'breach'],
    variants: [
      { id: 'boomerang', name: 'Boomerang', desc: 'Trapassa i nemici e torna indietro.', boomerang: true },
      { id: 'quake', name: 'Sismico', desc: 'Impatto più ampio che Stordisce 1,2s.', radiusMult: 1.6, stun: 1.2, applies: ['stun'] },
      { id: 'judge', name: 'Giudice', desc: '+40% danni ai nemici Marchiati o Consacrati.', stateBonus: 0.4 },
    ],
  },
  {
    id: 'lightbolt', vfx: 'boltHoly', name: 'Dardo di Luce', desc: 'Lampo sacro che trapassa.', unlockLevel: 1, mana: 12, cooldown: 4, shape: 'shot', range: 300, speed: 760, mult: 1.9, pierce: true, color: '#fde68a', style: 'holy', stagger: 45, tags: ['breach'], ai: 'target',
    variants: [
      rune('twin', 'Gemello', 'Due dardi al 65%.', { count: 2, spread: 0.2, mult: 1.25 }),
      rune('searing', 'Ardente', '+35% danni.', { mult: 2.55 }),
      rune('mending', 'Pietoso', 'Ti cura il 3% degli HP.', { heal: 0.03 }),
    ],
  },
  {
    id: 'healwave', vfx: 'novaHeal', name: 'Onda Curativa', desc: 'Ti cura, purifica e ferisce i nemici vicini.', unlockLevel: 4, mana: 26, cooldown: 9,
    radius: 160, mult: 1.3, healPct: 0.22, stagger: 40, ai: 'heal', tags: [], cleanse: true,
    variants: [
      { id: 'radiant', name: 'Radiosa', desc: '+60% danno sacro.', damageMult: 1.6 },
      { id: 'ward', name: 'Barriera', desc: 'Aggiunge uno scudo del 15% degli HP.', shieldPct: 0.15 },
      { id: 'echo', name: 'Eco', desc: 'Una seconda onda dopo 1,2s.', echo: 1.2 },
    ],
  },
  {
    id: 'blessing', vfx: 'auraHoly', name: 'Benedizione', desc: 'Più Attacco (anche agli alleati vicini) e Marchi i nemici.', unlockLevel: 6, mana: 28, cooldown: 18,
    radius: 220, atkBuff: 0.25, duration: 8, stagger: 25, ai: 'buff', buff: true, applies: ['mark'], cleanse: true,
    variants: [
      { id: 'fervor', name: 'Fervore', desc: '+25% velocità d’attacco.', atkSpeed: 0.25 },
      { id: 'aegis', name: 'Protezione', desc: 'Scudo del 20% degli HP e 25% di spine.', shieldPct: 0.2, thorns: 0.25 },
      { id: 'renewal', name: 'Rinnovo', desc: 'Recuperi il 3% HP al secondo.', regenPct: 0.03 },
    ],
  },
];

const BOLT = { shape: 'shot', style: 'holy', speed: 800, range: 340, color: '#fde68a' };

export const CLERIC_SPECS = [
  ...specialization('inquisitor', [
    {
      ...BOLT, id: 'radiantlance', vfx: 'beam', name: 'Lancia Radiosa', desc: 'Raggio perforante.', mana: 14, cooldown: 5, range: 440, speed: 1000, size: 13, pierce: true, mult: 2.2, stagger: 30, tags: ['ignite'], ai: 'target',
      variants: [
        rune('sear', 'Rovente', 'Brucia.', { states: ['burn'] }),
        rune('broad', 'Larga', '+30% danni.', { mult: 2.9, size: 18 }),
      ],
    },
    {
      id: 'avengingshield', vfx: 'parry', name: 'Scudo Vendicativo', desc: 'Parata sacra che riflette luce.', mana: 16, cooldown: 10, shape: 'parry', window: 0.6, block: 0.65, counter: { mult: 2, radius: 110 }, stagger: 45, ai: 'parry', buff: true,
      variants: [
        rune('wrath', 'Ira', 'Riflesso +40%.', { counter: { mult: 2.8, radius: 110 } }),
        rune('halo', 'Aureola', 'Riflesso su un’area più grande.', { counter: { mult: 2, radius: 180 } }),
      ],
    },
    {
      id: 'hereticmark', vfx: 'brand', color: '#fb923c', name: 'Marchio dell’Eretico', desc: 'I nemici marchiati subiscono più danno.', mana: 20, cooldown: 13, shape: 'blast', range: 340, radius: 120, mult: 1.2, states: ['mark', 'consecrated'], sunder: 6, hunted: { pct: 0.3, duration: 8 }, stagger: 25, ai: 'target',
      variants: [
        rune('brand', 'Infamia', '+50% danno critico subito.', { hunted: { pct: 0.5, duration: 8 } }),
        rune('crowd', 'Processo', 'Area molto più grande.', { radius: 190 }),
      ],
    },
    {
      id: 'heavenjudgement', vfx: 'judgement', name: 'Giudizio Celeste', desc: 'Un sigillo segna il punto, poi scende un pilastro di luce.', mana: 28, cooldown: 14, shape: 'blast', range: 380, radius: 130, windup: 0.6, mult: 4.3, stagger: 55, tags: ['heavy'], ai: 'cluster',
      variants: [
        rune('pillar', 'Colonna', '+30% danni.', { mult: 5.6 }),
        rune('stun', 'Verdetto', 'Stordisce per 1,5s.', { stun: 1.5 }),
      ],
    },
    {
      id: 'divineverdict', vfx: 'verdict', name: 'Sentenza Divina', desc: 'Due colpi dal cielo, uno dopo l’altro. Esegue sotto il 35% HP.', mana: 38, cooldown: 22, shape: 'blast', range: 380, radius: 140, windup: 0.4, mult: 3.4, echo: 0.7, stagger: 80, tags: ['heavy'], ai: 'cluster',
      variants: [
        rune('final', 'Inappellabile', 'Esegue sotto il 35% HP.', { execute: { threshold: 0.35, bonus: 0.8 } }),
        rune('wide', 'Universale', 'Raggio molto maggiore.', { radius: 200 }),
      ],
    },
  ]),
  ...specialization('priest', [
    {
      ...BOLT, id: 'holysmite', vfx: 'boltHoly', name: 'Castigo Sacro', desc: 'Lampo che esplode sul bersaglio e cresce con la potenza delle cure.', mana: 12, cooldown: 4, explode: 90, mult: 2, healScale: 2, stagger: 30, tags: ['heavy'], ai: 'target',
      variants: [
        rune('penance', 'Penitenza', 'Ti cura l’8% del danno.', { leech: 0.08 }),
        rune('zeal', 'Fervido', '+30% danni.', { mult: 2.6 }),
      ],
    },
    {
      id: 'divineaegis', vfx: 'parry', name: 'Egida Divina', desc: 'Parata che converte il danno in cura.', mana: 18, cooldown: 11, shape: 'parry', window: 0.7, block: 0.75, counter: { mult: 0.8, toHeal: 1 }, stagger: 35, ai: 'parry', buff: true,
      variants: [
        rune('grace', 'Grazia', 'Cura il 150% del danno bloccato.', { counter: { mult: 0.8, toHeal: 1.5 } }),
        rune('bulwark', 'Baluardo', 'Aggiunge uno scudo.', { counter: { mult: 0.8, toHeal: 1, shield: 0.15 } }),
      ],
    },
    {
      id: 'lightwell', vfx: 'well', name: 'Fonte di Luce', desc: 'Zona che ti cura e ferisce i nemici.', mana: 26, cooldown: 15, shape: 'zone', at: 'hero', radius: 130, duration: 6, interval: 0.5, mult: 2.4, regenPct: 0.035, style: 'banner', color: '#fde68a', stagger: 25, ai: 'heal',
      variants: [
        rune('deep', 'Profonda', 'Cura di più.', { regenPct: 0.055 }),
        rune('walking', 'Errante', 'Ti segue.', { follow: true }),
      ],
    },
    {
      id: 'healingprayer', vfx: 'novaHeal', color: '#4ade80', name: 'Preghiera di Guarigione', desc: 'Purifica e cura: metà subito, metà in 4s a chi ti resta vicino.', mana: 30, cooldown: 14, shape: 'area', radius: 170, mult: 1.4, heal: 0.35, over: { share: 0.5, duration: 4, interval: 0.5 }, cleanse: true, stagger: 25, ai: 'heal',
      variants: [
        rune('hymn', 'Corale', 'Cura il 48% degli HP.', { heal: 0.48 }),
        rune('ward', 'Protettiva', 'Aggiunge uno scudo.', { shield: 0.18 }),
      ],
    },
    {
      id: 'miracle', vfx: 'miracle', touch: 'blessed', name: 'Miracolo', desc: 'Barriera salva-vita.', mana: 45, cooldown: 40, shape: 'none', shield: 0.6, heal: 0.25, effect: { duration: 4, mods: { damageReduction: 0.35 } }, cleanse: true, stagger: 0, ai: 'heal', buff: true,
      variants: [
        rune('eternal', 'Duraturo', 'Protezione di 6s.', { effect: { duration: 6, mods: { damageReduction: 0.35 } } }),
        rune('great', 'Supremo', 'Scudo dell’80%.', { shield: 0.8 }),
      ],
    },
  ]),
  ...specialization('herald', [
    {
      id: 'consecrate', vfx: 'aura', name: 'Cerchio Consacrato', desc: 'Suolo sacro che ferisce e Consacra.', mana: 22, cooldown: 10,
      radius: 120, mult: 2.6, duration: 6, interval: 0.5, stagger: 45, ai: 'nova', tags: [], applies: ['consecrated'],
      variants: [
        { id: 'vast', name: 'Vasto', desc: 'Cerchio molto più grande.', radiusMult: 1.4 },
        { id: 'sanctuary', name: 'Santuario', desc: 'Dentro il cerchio recuperi il 3% HP al secondo.', regenPct: 0.03 },
        { id: 'flaming', name: 'Fiammeggiante', desc: 'Il cerchio Brucia i nemici.', applies: ['consecrated', 'burn'] },
      ],
    },
    {
      id: 'aurabarrier', vfx: 'ward', name: 'Barriera d’Aura', desc: 'Mitigazione finché resti nell’aura.', mana: 20, cooldown: 18, shape: 'zone', at: 'hero', follow: true, radius: 140, duration: 7, interval: 0.5, aura: { mods: { damageReduction: 0.2 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('thick', 'Salda', 'Mitigazione del 28%.', { aura: { mods: { damageReduction: 0.28 } } }),
        rune('shield', 'Lucente', 'Aggiunge uno scudo.', { shield: 0.15 }),
      ],
    },
    {
      id: 'fervorhymn', vfx: 'auraHoly', name: 'Inno di Fervore', desc: 'Più veloci, ricariche ridotte del 15% e Mana che torna, anche per gli alleati vicini.', mana: 24, cooldown: 18, shape: 'none', effect: { duration: 8, mods: { cdr: 0.15, manaRegen: 4 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('march', 'Marcia', 'Anche +20% velocità.', { effect: { duration: 8, mods: { speedPct: 0.2, cdr: 0.15, manaRegen: 4 } } }),
        rune('crescendo', 'Crescendo', 'Molto più Mana.', { effect: { duration: 8, mods: { cdr: 0.15, manaRegen: 8 } } }),
      ],
    },
    {
      id: 'holydetonation', vfx: 'novaHoly', name: 'Detonazione Sacra', desc: 'Esplode le cariche sacre sui Consacrati.', mana: 30, cooldown: 14, shape: 'area', radius: 180, mult: 2.4, detonate: { state: 'consecrated', bonus: 1.4 }, stagger: 60, tags: ['heavy'], ai: 'nova',
      variants: [
        rune('nova', 'Nova', 'Raggio molto maggiore.', { radius: 250 }),
        rune('faith', 'Fede', 'Detonazione ancora più forte.', { detonate: { state: 'consecrated', bonus: 2.2 } }),
      ],
    },
    {
      id: 'lightbanner', vfx: 'lightbanner', name: 'Stendardo della Luce', desc: 'Lungo potenziamento con rigenerazione.', mana: 36, cooldown: 28, shape: 'zone', at: 'hero', follow: true, radius: 160, color: '#fde68a', duration: 12, interval: 1, regenPct: 0.025, aura: { mods: { damagePct: 0.2, defensePct: 0.2 } }, stagger: 0, ai: 'buff', buff: true,
      variants: [
        rune('radiance', 'Splendore', 'Danno +28%.', { aura: { mods: { damagePct: 0.28, defensePct: 0.2 } } }),
        rune('renewal', 'Rinnovo', 'Rigenera di più.', { regenPct: 0.04 }),
      ],
    },
  ]),
];
