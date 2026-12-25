// Chierico: sacerdote da battaglia, danno sacro e supporto
export const CLERIC_SKILLS = [
  {
    id: 'hammer', key: '1', name: 'Martello Sacro', desc: 'Martello celeste sul bersaglio.', unlockLevel: 1, mana: 14, cooldown: 5,
    range: 240, radius: 75, mult: 2.3, speed: 560, ai: 'target', tags: ['heavy', 'breach'],
    variants: [
      { id: 'boomerang', name: 'Boomerang', desc: 'Trapassa i nemici e torna indietro.', boomerang: true },
      { id: 'quake', name: 'Sismico', desc: 'Impatto più ampio che Stordisce 1,2s.', radiusMult: 1.6, stun: 1.2, applies: ['stun'] },
      { id: 'judge', name: 'Giudice', desc: '+40% danni ai nemici Marchiati o Consacrati.', stateBonus: 0.4 },
    ],
  },
  {
    id: 'consecrate', key: '2', name: 'Cerchio Consacrato', desc: 'Suolo sacro che ferisce e Consacra.', unlockLevel: 2, mana: 22, cooldown: 10,
    radius: 120, mult: 2.6, duration: 6, interval: 0.5, ai: 'nova', tags: [], applies: ['consecrated'],
    variants: [
      { id: 'vast', name: 'Vasto', desc: 'Cerchio molto più grande.', radiusMult: 1.4 },
      { id: 'sanctuary', name: 'Santuario', desc: 'Dentro il cerchio recuperi il 3% HP al secondo.', regenPct: 0.03 },
      { id: 'flaming', name: 'Fiammeggiante', desc: 'Il cerchio Brucia i nemici.', applies: ['consecrated', 'burn'] },
    ],
  },
  {
    id: 'healwave', key: '3', name: 'Onda Curativa', desc: 'Ti cura e ferisce i nemici vicini.', unlockLevel: 3, mana: 26, cooldown: 9,
    radius: 160, mult: 1.3, healPct: 0.22, ai: 'heal', tags: [],
    variants: [
      { id: 'radiant', name: 'Radiosa', desc: '+60% danno sacro.', damageMult: 1.6 },
      { id: 'ward', name: 'Barriera', desc: 'Aggiunge uno scudo del 15% degli HP.', shieldPct: 0.15 },
      { id: 'echo', name: 'Eco', desc: 'Una seconda onda dopo 1,2s.', echo: 1.2 },
    ],
  },
  {
    id: 'blessing', key: '4', name: 'Benedizione', desc: 'Più Attacco e Marchi i nemici vicini.', unlockLevel: 4, mana: 28, cooldown: 18,
    radius: 220, atkBuff: 0.25, duration: 8, ai: 'buff', buff: true, applies: ['mark'],
    variants: [
      { id: 'fervor', name: 'Fervore', desc: '+25% velocità d’attacco.', atkSpeed: 0.25 },
      { id: 'aegis', name: 'Protezione', desc: 'Scudo del 20% degli HP e 25% di spine.', shieldPct: 0.2, thorns: 0.25 },
      { id: 'renewal', name: 'Rinnovo', desc: 'Recuperi il 3% HP al secondo.', regenPct: 0.03 },
    ],
  },
];
