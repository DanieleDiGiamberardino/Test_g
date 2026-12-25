export const TILE_SIZE = 48;
export const WORLD_TILES = 60;
export const WORLD_SIZE = TILE_SIZE * WORLD_TILES; // 2880px

export const MAX_HERO_LEVEL = 80;
// Le Stelle crescono in parallelo ai livelli da qui in poi
export const PARAGON_UNLOCK_LEVEL = 30;
export const PARAGON_SHARE = 0.25;
// Oltre il Lv. 30 HP e Attacco di eroe e oggetti seguono la curva dei nemici
export const ENDGAME = { from: 30, growth: 1.12 };
export const endgameScale = (level) => ENDGAME.growth ** Math.max(0, level - ENDGAME.from);
// XP per livello: crescita ripida fino a `softFrom`, poi più dolce
export const XP_CURVE = { base: 90, growth: 1.42, softFrom: 10, softGrowth: 1.1 };

export const CRIT_MULT = 1.6;
export const DAMAGE_ROLL = { min: 0.9, spread: 0.2 }; // ±10% su ogni colpo
// Riduzione = DEF / (DEF + base + perLevel × livello dell’attaccante): mai 100%
export const DEFENSE = { base: 50, perLevel: 15 };
// Nemici oltre `grace` livelli sopra l’eroe: meno danno inflitto, più danno subito
export const LEVEL_DELTA = { grace: 3, dealtPerLevel: 0.12, dealtMin: 0.15, takenPerLevel: 0.1 };

// Nemici di zona e dei dungeon: HP, danno e Difesa crescono per livello dai valori di Lv. 1
export const ENEMY_LEVEL_GROWTH = 1.12;
export const ENEMY_XP_GROWTH = 1.1;

// Economia: l’oro cresce col livello del nemico, l’Enhance col livello dello slot
export const GOLD_GROWTH = 1.1;
export const ENHANCE_COST = { gold: 60, growth: 1.25 };

// Tetti ai bonus da gear e talenti
export const STAT_CAPS = { crit: 0.75, cdr: 0.4, lifesteal: 0.1 };
export const BLEED = { duration: 4, tick: 0.5, attackPctPerSec: 0.25 };
// Marchio del Set delle Ceneri: più critici contro i nemici colpiti dalla Carica
export const ASH_MARK = { duration: 4, crit: 0.15 };
export const PULL = { radiusMult: 1.6, distance: 70 };
export const CHARGE_IMPACT = { radius: 60 };

export const INVENTORY_SIZE = 40;
// Baule condiviso tra gli eroi: un pezzo ritirato si indossa da `livello oggetto − margine`
export const STASH_SIZE = 32;
export const STASH_LEVEL_MARGIN = 5;
export const AUTOSAVE_SECONDS = 10;

export const OFFLINE = {
  minSeconds: 60,
  capSeconds: 8 * 3600,
  goldPerMin: (level) => 4 + level * 1.5,
  xpPerMin: (level) => 4 + level * 1.5,
};

// Le abilità crescono da sole col livello: `curve` = [livello, rango equivalente], interpolata.
// Maestria e Apice si accendono a livelli fissi; il +Skill del gear si somma a parte
export const SKILL_SCALING = {
  curve: [[1, 1], [30, 4], [46, 6], [62, 8], [80, 9]],
  perRank: 0.06,
  perGear: 0.1,
  maxGear: 8,
  maestry: 35,
  apex: 62,
};
