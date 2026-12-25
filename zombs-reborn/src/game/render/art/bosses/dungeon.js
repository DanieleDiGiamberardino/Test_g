// I dieci Boss di spedizione: quattro sagome base con la loro palette, più copricapo e arma unici
const crown = (k, x, y, fill, gem) => k.path(`M${x - 10} ${y}L${x - 12} ${y - 12}L${x - 5} ${y - 6}L${x} ${y - 15}L${x + 5} ${y - 6}L${x + 12} ${y - 12}L${x + 10} ${y}Z`, fill, 1.6) + k.disc(x, y - 4, 2, gem, 1);
const staff = (k, x, gem) => k.path(`M${x} 14h3.500v44h-3.500z`, k.mat('wood'), 1.6) + k.halo(x + 2, 11, 10, gem) + k.disc(x + 2, 11, 5.5, gem, 1.6) + k.disc(x, 9, 1.6, '#fff', 0);
const axe = (k, x, edge) => k.path(`M${x} 14h3.500v44h-3.500z`, k.mat('wood'), 1.6) + k.cel(`M${x + 1} 12Q${x + 14} 6 ${x + 13} 24Q${x + 8} 33 ${x + 1} 28Z`, edge, { w: 1.8 }) + k.cel(`M${x + 1} 14Q${x - 9} 10 ${x - 8} 24L${x + 1} 26Z`, edge, { w: 1.8 });
const horns = (k, x, y, fill) => [-1, 1].map((s) => k.path(`M${x + 6 * s} ${y}Q${x + 20 * s} ${y} ${x + 17 * s} ${y - 15}Q${x + 14 * s} ${y - 6} ${x + 5 * s} ${y - 7}Z`, fill, 1.6)).join('');
const halo = (k, x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="#14141c" stroke-width="4.500"/><circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="2"/>` + [0, 1, 2, 3, 4, 5].map((i) => k.spark(x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r, 3, color)).join('');

// `back` va dietro la sagoma, `front` davanti. `p` sono i punti d'attacco
export const EXTRAS = {
  crypt: { // Archivista Sepolto: libro incatenato e lanterna d'anime
    back: (k) => halo(k, 33, 17, 18, '#7dd3fc'),
    front: (k) => staff(k, 5, '#7dd3fc') + k.cel('M38 44L56 40L59 54L41 58Z', ['#7c5a3a', '#3a2210'], { w: 1.8 }) + k.path('M42 46L55 43L57 52L44 55Z', '#f4ecd4', 1) + k.line('M36 48L62 50', '#14141c', 3) + k.line('M36 48L62 50', '#b9bcc4', 1.2),
  },
  den: { // Barone Scrocco: cilindro, monocolo e sacco d'oro
    back: (k) => k.cel('M2 36Q-2 56 14 56Q26 54 20 38L14 34L8 33Z', ['#b98752', '#5e3a1a'], { w: 1.8 }) + [[6, 30], [13, 28], [18, 33]].map(([x, y]) => k.disc(x, y, 3.5, k.mat('gold'), 1.2)).join(''),
    front: (k) => k.cel('M26 7L27 -6H45L46 8Z', ['#3a2a3f', '#140c18'], { w: 1.6 }) + k.path('M20 7Q36 3 52 9L51 12Q36 8 21 11Z', '#3a2a3f', 1.4) + k.line('M27 4Q36 2 45 5', '#facc15', 2.4) + `<circle cx="44" cy="23" r="5" stroke="#facc15" stroke-width="1.800"/>` + k.line('M48 27Q50 36 44 40', '#facc15', 1),
  },
  forge: { // Mastro Ossidiana: martello da forgia e incudine sulle spalle
    back: (k) => k.cel('M2 14H24L20 20H16V27H8V20Q3 20 2 14Z', ['#70747f', '#2c2f38'], { w: 1.8 }),
    front: (k) => k.path('M7 30h4v28h-4z', k.mat('wood'), 1.6) + k.cel('M-1 22H20V34H-1Z', ['#8a3410', '#2a0c04'], { w: 1.8 }) + k.line('M2 26l6 4l5-4l5 4', '#ffb347', 1.6),
  },
  ossuary: { // Ossarca Morvane: corona di costole e falce
    back: (k) => [-1, 1].map((s) => [0, 1, 2].map((i) => k.path(`M${32 + 10 * s} ${26 + i * 8}Q${32 + (30 - i * 3) * s} ${18 + i * 9} ${32 + (24 - i * 3) * s} ${2 + i * 12}Q${32 + (22 - i * 3) * s} ${20 + i * 7} ${32 + 8 * s} ${31 + i * 7}Z`, k.mat('bone'), 1.4)).join('')).join(''),
    front: (k, p) => crown(k, p.head[0], p.head[1] - 9, k.mat('bone'), '#a855f7') + k.path('M3 8h3.500v50h-3.500z', k.mat('wood'), 1.6) + k.cel('M5 9Q22 -2 30 16Q19 8 5 16Z', ['#e9e4d4', '#8b8266'], { w: 1.6 }),
  },
  citadel: { // Titano di Guardia: cristalli sulle spalle e scudo a torre
    back: (k) => [[10, 22, 16], [52, 20, 18], [22, 12, 12], [44, 10, 13]].map(([x, y, h]) => k.path(`M${x - 5} ${y}L${x} ${y - h}L${x + 5} ${y}L${x} ${y + 7}Z`, k.mat('leaf'), 1.6) + k.line(`M${x} ${y - h + 2}V${y + 4}`, '#d9ffd2', 0.9)).join(''),
    front: (k) => k.cel('M-2 27L20 25V50L9 60L-2 50Z', ['#5fb596', '#14543f'], { w: 2 }) + k.path('M9 31L15 39L9 50L3 39Z', k.mat('gold'), 1.4),
  },
  bastion: { // Castellana Cremisi: elmo alato e alabarda
    back: (k) => [-1, 1].map((s) => k.cel(`M${33 + 8 * s} 18Q${33 + 30 * s} 16 ${33 + 30 * s} -2Q${33 + 22 * s} 6 ${33 + 19 * s} 3Q${33 + 17 * s} 11 ${33 + 8 * s} 10Z`, ['#fecaca', '#b4616b'], { w: 1.6 })).join(''),
    front: (k) => axe(k, 53, ['#f4f7fb', '#8b96a8']) + k.path('M54.500 0L59 13H50Z', k.mat('blood'), 1.6) + k.path('M22 9Q33 4 45 9L44 13Q33 9 23 13Z', k.mat('gold'), 1.2),
  },
  vault: { // Oracolo dell'Eclissi: disco solare oscurato e tre occhi
    back: (k) => k.halo(33, 16, 26, '#c4b5fd') + k.disc(33, 15, 17, '#1d1145', 2) + halo(k, 33, 15, 20, '#ffd9a0'),
    front: (k, p) => k.disc(p.head[0] + 3, p.head[1] - 7, 3.4, '#ffd9a0', 1.4) + k.disc(p.head[0] + 3.500, p.head[1] - 7, 1.3, '#14141c', 0) + [[6, 34], [59, 24], [56, 48]].map(([x, y]) => k.disc(x, y, 4, k.mat('arcane'), 1.4) + k.disc(x - 1, y - 1, 1.2, '#fff', 0)).join(''),
  },
  furnace: { // Divoratore Abissale: fauci di brace sul ventre e tentacoli
    back: (k) => ['M16 40Q-4 36 3 18Q4 30 20 30Z', 'M48 40Q68 36 61 16Q60 30 44 30Z', 'M18 48Q0 52 0 62Q10 54 24 56Z', 'M46 48Q64 52 64 62Q54 54 40 56Z'].map((d) => k.cel(d, ['#c2551c', '#4a1505'], { w: 1.6 })).join(''),
    front: (k) => k.halo(32, 42, 16, '#ff8a1f') + k.path('M20 36Q32 30 44 36Q42 52 32 54Q22 52 20 36Z', '#1a0503', 2) + k.path('M22 37l4 6l3-7l3 7l4-7l3 7l4-6l1 2l-4 1zM25 50l3-6l4 7l4-7l3 6q-7 4-14 0z', k.mat('bone'), 1) + k.disc(32, 45, 3, '#ffb347', 0),
  },
  spire: { // Matriarca del Crepuscolo: ali di falena e tiara
    back: (k) => [-1, 1].map((s) => k.cel(`M${32 + 6 * s} 30Q${32 + 26 * s} -4 ${32 + 34 * s} 10Q${32 + 36 * s} 28 ${32 + 20 * s} 34Q${32 + 32 * s} 40 ${32 + 26 * s} 52Q${32 + 14 * s} 54 ${32 + 6 * s} 40Z`, ['#f472b6', '#831843'], { w: 1.8 }) + k.disc(32 + 24 * s, 16, 4.5, '#fbcfe8', 1.2) + k.disc(32 + 24 * s, 16, 1.8, '#3b0764', 0)).join(''),
    front: (k, p) => crown(k, p.head[0], p.head[1] - 10, '#fbcfe8', '#831843'),
  },
  throne: { // Sovrano del Vuoto: corona sospesa, anello e spada del Vuoto
    back: (k) => k.halo(32, 30, 36, '#a855f7') + halo(k, 32, 28, 27, '#f0abfc'),
    front: (k, p) => horns(k, p.head[0], p.head[1] - 5, '#2b0636') + crown(k, p.head[0], p.head[1] - 14, k.mat('set-void'), '#fde08a') + k.cel('M3 56L-2 20L5 8L11 22L9 56Z', ['#c084fc', '#4c1d8f'], { w: 1.8 }) + k.line('M4.500 14V52', '#f6e3ff', 1.2) + k.path('M-3 52H15V56H-3Z', k.mat('gold'), 1.4),
  },
};
