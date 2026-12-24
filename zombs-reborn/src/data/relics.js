export const RELIC_RARITIES = {
  common:    { id: 'common',    label: 'Comune',      color: '#94a3b8', weight: 10 },
  rare:      { id: 'rare',      label: 'Rara',        color: '#38bdf8', weight: 6 },
  epic:      { id: 'epic',      label: 'Epica',       color: '#c084fc', weight: 3 },
  legendary: { id: 'legendary', label: 'Leggendaria', color: '#f59e0b', weight: 1.5 },
};

export const RELIC_TAGS = {
  blood:  { id: 'blood',  label: 'SANGUE',  color: '#ef4444' },
  forge:  { id: 'forge',  label: 'FORGIA',  color: '#f97316' },
  powder: { id: 'powder', label: 'POLVERE', color: '#facc15' },
  arcane: { id: 'arcane', label: 'ARCANO',  color: '#c084fc' },
};

export const TRANSFORMATIONS = {
  blood_lord: { id: 'blood_lord', tag: 'blood', required: 3, name: 'Signore del Sangue', desc: '+15% danno e +4 HP ad ogni uccisione.', stats: { heroDmgAdd: 0.15 }, mods: { vampHeal: 4 } },
  master_smith: { id: 'master_smith', tag: 'forge', required: 3, name: 'Mastro Fabbro', desc: '+80 HP massimi e +10% danno.', stats: { bonusHp: 80, heroDmgAdd: 0.1 } },
  mad_gunner: { id: 'mad_gunner', tag: 'powder', required: 3, name: 'Artigliere Folle', desc: 'I nemici uccisi esplodono con raggio maggiore.', mods: { explodeOnKillPct: 0.2, explodeRadiusAdd: 30 } },
  archmage: { id: 'archmage', tag: 'arcane', required: 3, name: 'Arcimago', desc: '-25% ricarica abilità e +1 salto elettrico.', stats: { cooldownMult: 0.75 }, mods: { teslaChain: 1 } },
};

export const RELICS = {
  vampirism: { id: 'vampirism', name: 'Calice Ematico', rarity: 'epic', tags: ['blood'], desc: 'Ogni uccisione ti cura di +5 HP.', mods: { vampHeal: 5 } },
  glass_heart: { id: 'glass_heart', name: 'Cuore di Vetro', rarity: 'legendary', tags: ['blood', 'arcane'], desc: 'Danno x1.6, ma HP massimi ridotti del 35%.', stats: { heroDmgMult: 1.6 }, mods: { hpMult: 0.65 } },
  volatile_corpse: { id: 'volatile_corpse', name: 'Polvere Necrotica', rarity: 'epic', tags: ['powder', 'blood'], desc: 'I nemici uccisi esplodono (35% dei loro HP).', mods: { explodeOnKillPct: 0.35 } },
  tesla_coil: { id: 'tesla_coil', name: 'Bobina di Tesla', rarity: 'rare', tags: ['arcane', 'powder'], desc: 'Ogni colpo di spada scatena un arco che salta a 2 nemici.', mods: { teslaChain: 2 } },
  heavy_barrels: { id: 'heavy_barrels', name: 'Lama Ciclopica', rarity: 'rare', tags: ['forge', 'powder'], desc: 'Danno x1.6, ma cadenza d’attacco -25%.', stats: { heroDmgMult: 1.6, heroAtkSpeedMult: 0.75 } },
  lead_milk: { id: 'lead_milk', name: 'Latte di Piombo', rarity: 'rare', tags: ['forge', 'arcane'], desc: 'Cadenza d’attacco x1.6, ma danno x0.8.', stats: { heroDmgMult: 0.8, heroAtkSpeedMult: 1.6 } },
  midas: { id: 'midas', name: 'Tocco di Mida', rarity: 'common', tags: ['forge'], desc: '+50% Oro dai nemici.', stats: { goldDropAdd: 0.5 } },
  iron_heart: { id: 'iron_heart', name: 'Cuore di Ferro', rarity: 'common', tags: ['blood'], desc: '+60 HP massimi.', stats: { bonusHp: 60 } },
  d6_dice: { id: 'd6_dice', name: 'Dado D6', rarity: 'rare', tags: ['arcane'], desc: '+3 Re-roll immediati.', mods: { grantRerolls: 3 } },
};
