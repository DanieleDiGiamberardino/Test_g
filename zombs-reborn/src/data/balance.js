export const TILE_SIZE = 48;
export const WORLD_TILES = 60;
export const WORLD_SIZE = TILE_SIZE * WORLD_TILES; // 2880px

export const MAX_HERO_LEVEL = 30;
// XP per livello: crescita ripida fino a `softFrom`, poi più dolce
export const XP_CURVE = { base: 90, growth: 1.42, softFrom: 10, softGrowth: 1.1 };

export const CRIT_MULT = 1.6;
export const DAMAGE_ROLL = { min: 0.9, spread: 0.2 }; // ±10% su ogni colpo
export const DEFENSE_SOFTCAP = 60; // riduzione = def / (def + SOFTCAP)
export const MAX_DEFENSE_REDUCTION = 0.7;

// Tetti ai bonus da gear e talenti
export const STAT_CAPS = { crit: 0.75, cdr: 0.4, lifesteal: 0.1 };
export const EXECUTE_THRESHOLD = 0.4; // Esecuzione: nemici sotto questa frazione di HP
export const BLEED = { duration: 4, tick: 0.5, attackPctPerSec: 0.25 };
export const PULL = { radiusMult: 1.6, distance: 70 };
export const CHARGE_IMPACT = { radius: 60, stunRadius: 80, explodeRadius: 120 };

export const INVENTORY_SIZE = 40;
export const AUTOSAVE_SECONDS = 10;

export const OFFLINE = {
  minSeconds: 60,
  capSeconds: 8 * 3600,
  goldPerMin: (level) => 4 + level * 1.5,
  xpPerMin: (level) => 4 + level * 1.5,
};
