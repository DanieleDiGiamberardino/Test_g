// Fasce di livello fisse per sotto-area fuori da Normale: crescono allontanandosi dal villaggio,
// il Boss sta al tetto della zona. In Normale valgono i `levels` di zones.js
export const REGION_BANDS = {
  heroic: {
    ratkin_fields: [25, 26], ratkin_warren: [27, 28], wolf_woods: [29, 30], king_lair: [32, 32],
    raider_east: [33, 34], raider_west: [34, 35], guard_west: [35, 36], cult_east: [37, 38], lord_lair: [40, 40],
    dune_camp: [29, 30], dune_bones: [30, 31], dune_shrine: [31, 32], dune_ridge: [32, 33],
    frost_pack: [33, 34], frost_barrow: [34, 35], frost_circle: [35, 35], frost_gorge: [36, 36],
    ash_quarry: [36, 37], ash_field: [37, 38], ash_rift: [38, 39], ash_wall: [39, 39],
    dune_lair: [34, 34], frost_lair: [37, 37], obsidian_lair: [40, 40],
  },
  nightmare: {
    ratkin_fields: [41, 43], ratkin_warren: [43, 45], wolf_woods: [46, 48], king_lair: [50, 50],
    raider_east: [51, 52], raider_west: [52, 53], guard_west: [54, 55], cult_east: [57, 58], lord_lair: [60, 60],
    dune_camp: [45, 46], dune_bones: [46, 47], dune_shrine: [48, 49], dune_ridge: [49, 51],
    frost_pack: [50, 51], frost_barrow: [51, 52], frost_circle: [53, 54], frost_gorge: [54, 55],
    ash_quarry: [54, 55], ash_field: [55, 56], ash_rift: [57, 58], ash_wall: [58, 59],
    dune_lair: [52, 52], frost_lair: [56, 56], obsidian_lair: [60, 60],
  },
  torment: {
    ratkin_fields: [61, 63], ratkin_warren: [63, 65], wolf_woods: [66, 68], king_lair: [70, 70],
    raider_east: [71, 72], raider_west: [72, 73], guard_west: [74, 75], cult_east: [77, 78], lord_lair: [80, 80],
    dune_camp: [65, 66], dune_bones: [66, 67], dune_shrine: [68, 69], dune_ridge: [69, 71],
    frost_pack: [70, 71], frost_barrow: [71, 72], frost_circle: [73, 74], frost_gorge: [74, 75],
    ash_quarry: [74, 75], ash_field: [75, 76], ash_rift: [77, 78], ash_wall: [78, 79],
    dune_lair: [72, 72], frost_lair: [76, 76], obsidian_lair: [80, 80],
  },
};

// Indicatore di rischio: livelli di margine sotto la fascia e sopra di essa
export const RISK = { below: 3, above: 4 };
