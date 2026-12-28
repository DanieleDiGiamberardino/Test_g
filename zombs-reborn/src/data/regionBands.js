// Fasce di livello fisse per sotto-area fuori da Normale: crescono allontanandosi dal villaggio,
// il Boss sta al tetto della zona e le regioni seguono l’ordine di Normale. In Normale valgono i `levels` di zones.js
export const REGION_BANDS = {
  heroic: {
    ratkin_fields: [30, 30], ratkin_warren: [30, 31], wolf_woods: [31, 32], king_lair: [32, 32],
    raider_east: [32, 32], raider_west: [32, 33], guard_west: [33, 33], cult_east: [33, 34], lord_lair: [34, 34],
    dune_camp: [34, 34], dune_bones: [34, 35], dune_shrine: [35, 35], dune_ridge: [35, 36], dune_lair: [36, 36],
    frost_pack: [36, 36], frost_barrow: [36, 37], frost_circle: [37, 37], frost_gorge: [37, 38], frost_lair: [38, 38],
    ash_quarry: [38, 38], ash_field: [38, 39], ash_rift: [39, 39], ash_wall: [39, 40], obsidian_lair: [40, 40],
  },
  nightmare: {
    ratkin_fields: [41, 42], ratkin_warren: [42, 43], wolf_woods: [43, 44], king_lair: [44, 44],
    raider_east: [45, 45], raider_west: [45, 46], guard_west: [46, 47], cult_east: [47, 48], lord_lair: [48, 48],
    dune_camp: [49, 49], dune_bones: [49, 50], dune_shrine: [50, 51], dune_ridge: [51, 52], dune_lair: [52, 52],
    frost_pack: [53, 53], frost_barrow: [53, 54], frost_circle: [54, 55], frost_gorge: [55, 56], frost_lair: [56, 56],
    ash_quarry: [57, 57], ash_field: [57, 58], ash_rift: [58, 59], ash_wall: [59, 60], obsidian_lair: [60, 60],
  },
  torment: {
    ratkin_fields: [61, 62], ratkin_warren: [62, 63], wolf_woods: [63, 64], king_lair: [64, 64],
    raider_east: [65, 65], raider_west: [65, 66], guard_west: [66, 67], cult_east: [67, 68], lord_lair: [68, 68],
    dune_camp: [69, 69], dune_bones: [69, 70], dune_shrine: [70, 71], dune_ridge: [71, 72], dune_lair: [72, 72],
    frost_pack: [73, 73], frost_barrow: [73, 74], frost_circle: [74, 75], frost_gorge: [75, 76], frost_lair: [76, 76],
    ash_quarry: [77, 77], ash_field: [77, 78], ash_rift: [78, 79], ash_wall: [79, 80], obsidian_lair: [80, 80],
  },
};

// Indicatore di rischio: livelli di margine sotto la fascia e sopra di essa
export const RISK = { below: 3, above: 4 };
