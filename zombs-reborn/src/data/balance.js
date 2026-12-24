export const TILE_SIZE = 48;
export const WORLD_TILES = 60;
export const WORLD_SIZE = TILE_SIZE * WORLD_TILES; // 2880px

export const CRIT_MULT = 1.6;
export const DEFENSE_SOFTCAP = 60; // riduzione = def / (def + SOFTCAP)
export const MAX_DEFENSE_REDUCTION = 0.7;

export const INVENTORY_SIZE = 40;
export const AUTOSAVE_SECONDS = 10;

export const OFFLINE = {
  minSeconds: 60,
  capSeconds: 8 * 3600,
  goldPerMin: (level) => 4 + level * 1.5,
  xpPerMin: (level) => 4 + level * 1.5,
};
