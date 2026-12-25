// Ornamenti sopra le sagome base: il tratto del veterano, il segno della difficoltà e il Vuoto.
// `p` sono i punti d'attacco della sagoma (spalle, petto, testa, schiena)
const horn = (k, [x, y], side, color) => k.cel(`M${x - 4 * side} ${y - 4}Q${x + 8 * side} ${y - 7} ${x + 8 * side} ${y - 17}Q${x + 13 * side} ${y - 3} ${x + 2 * side} ${y + 2}Z`, [color, '#7a4a0c'], { w: 2 });

export const TRAITS = {
  // Corna da berserker
  horns: (k, p, c) => horn(k, [p.head[0] - 6, p.head[1] - 2], -1, c) + horn(k, [p.head[0] + 6, p.head[1] - 2], 1, c),
  // Criniera del capobranco
  mane: (k, p, c) => {
    const [x, y] = p.head;
    return k.cel(`M${x - 8} ${y - 6}L${x - 22} ${y - 10}L${x - 16} ${y - 1}L${x - 28} ${y + 4}L${x - 17} ${y + 8}L${x - 24} ${y + 17}L${x - 8} ${y + 13}Z`, [c, '#8a3a3a'], { w: 2 });
  },
  // Spallacci chiodati
  spikes: (k, p, c) => p.shoulders.map(([x, y], i) => {
    const s = i ? 1 : -1;
    return k.path(`M${x - 5} ${y}L${x + 7 * s} ${y - 11}L${x + 2} ${y - 2}L${x + 11 * s} ${y - 3}L${x + 3 * s} ${y + 5}Z`, c, 2);
  }).join(''),
  // Fiamma sul cappuccio
  flame: (k, p) => {
    const [x, y] = p.head;
    return k.halo(x - 6, y - 10, 14, '#ff8a1f') + k.path(`M${x - 2} ${y - 6}Q${x - 16} ${y - 8} ${x - 14} ${y - 22}Q${x - 9} ${y - 14} ${x - 4} ${y - 17}Q${x + 6} ${y - 14} ${x - 2} ${y - 6}Z`, k.mat('fire'), 2);
  },
};

export const TIERS = {
  // Eroica, veterani di guerra: spallacci di bronzo e cicatrici
  heroic: (k, p) => [
    ...p.shoulders.map(([x, y], i) => k.cel(`M${x - 7} ${y + 1}Q${x - 6} ${y - 8} ${x + 1} ${y - 7}Q${x + 8} ${y - 5} ${x + 6} ${y + 3}Q${x} ${y + 6} ${x - 7} ${y + 1}Z`, ['#e8c08a', '#8a5522'], { w: 2, drop: 2 }) + k.disc(x + (i ? 1 : -1), y - 3, 1.4, '#fff1b0', 0.8)),
    k.line(`M${p.head[0] + 1} ${p.head[1] - 6}l8 11m-7 -5l5 -3`, '#8f1d1d', 1.8),
    k.line(`M${p.chest[0] - 8} ${p.chest[1] - 4}l9 8m-6 -1l4 -4`, '#8f1d1d', 1.6),
  ].join(''),
  // Incubo, corruzione cremisi: spine e vene accese
  nightmare: (k, p) => {
    const [bx, by] = p.back;
    const thorns = [[0, -8], [-2, 2], [1, 11]].map(([dx, dy]) => k.path(`M${bx + dx + 3} ${by + dy - 4}L${bx + dx - 10} ${by + dy - 7}L${bx + dx + 2} ${by + dy + 4}Z`, '#b3123a', 2));
    return [
      ...thorns,
      ...p.shoulders.map(([x, y]) => k.path(`M${x - 4} ${y - 1}L${x} ${y - 14}L${x + 4} ${y - 1}Z`, '#e11d48', 1.8)),
      k.halo(p.chest[0], p.chest[1], 13, '#f43f5e'),
      k.line(`M${p.chest[0]} ${p.chest[1] - 8}l-3 6l5 4l-4 7m-1 -11l-7 -2m9 6l7 1`, '#ff4d6d', 1.7),
    ].join('');
  },
  // Tormento, fratture del Vuoto: crepe indaco e oro, schegge sospese
  torment: (k, p) => {
    const [x, y] = p.chest;
    const crack = `M${x - 3} ${y - 12}l5 7l-6 6l7 5l-3 9m2 -14l8 -3m-13 -3l-8 1`;
    return [
      k.halo(x, y, 18, '#6366f1'),
      k.line(crack, '#1e1b4b', 4),
      k.line(crack, '#fde08a', 1.7),
      ...[[p.shoulders[0][0] - 8, p.shoulders[0][1] - 12], [p.shoulders[1][0] + 9, p.shoulders[1][1] - 9], [p.head[0] - 2, p.head[1] - 17]].map(([sx, sy]) => k.path(`M${sx} ${sy - 6}L${sx + 3.500} ${sy}L${sx} ${sy + 5}L${sx - 3.500} ${sy}Z`, '#4f46e5', 1.8) + k.spark(sx - 0.500, sy - 1.500, 2, '#fde08a')),
    ].join('');
  },
};
