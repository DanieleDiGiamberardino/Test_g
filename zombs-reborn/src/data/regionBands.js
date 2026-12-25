// Fasce di livello fisse per sotto-area fuori da Normale: crescono allontanandosi dal villaggio,
// il Boss sta al tetto della zona. In Normale valgono i `levels` di zones.js
export const REGION_BANDS = {
  heroic: {
    ratkin_fields: [25, 26], ratkin_warren: [27, 28], wolf_woods: [29, 30], king_lair: [32, 32],
    raider_east: [33, 34], raider_west: [34, 35], guard_west: [35, 36], cult_east: [37, 38], lord_lair: [40, 40],
  },
  nightmare: {
    ratkin_fields: [41, 43], ratkin_warren: [43, 45], wolf_woods: [46, 48], king_lair: [50, 50],
    raider_east: [51, 52], raider_west: [52, 53], guard_west: [54, 55], cult_east: [57, 58], lord_lair: [60, 60],
  },
  torment: {
    ratkin_fields: [61, 63], ratkin_warren: [63, 65], wolf_woods: [66, 68], king_lair: [70, 70],
    raider_east: [71, 72], raider_west: [72, 73], guard_west: [74, 75], cult_east: [77, 78], lord_lair: [80, 80],
  },
};

// Indicatore di rischio: livelli di margine sotto la fascia e sopra di essa
export const RISK = { below: 3, above: 4 };
