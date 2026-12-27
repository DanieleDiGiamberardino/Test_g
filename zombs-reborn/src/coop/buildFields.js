// I campi di un eroe che cambiano con la scheda Personaggio, il Campo Base e i premi: il client li copia
// sulla vista, il server li sostituisce con `UPDATE_HERO`. La Reliquia è in `equipped.relic` (col suo grado)
export const BUILD_FIELDS = [
  'inventory', 'equipped', 'skillVariants', 'equippedSkills', 'skillCombos', 'talents', 'enhance', 'paragon', 'bestiary', 'presets',
  'autoSalvage', 'relicSeen', 'relicRolls', 'milestones', 'bounties', 'camp', 'dungeonClears', 'kills', 'bossKills',
  'nextUid', 'syncMax', 'transmog',
];

// In Spedizione restano quelli con cui si è entrati
export const DUNGEON_LOCKED_FIELDS = ['talents', 'equippedSkills', 'skillCombos', 'skillVariants', 'presets', 'transmog'];
