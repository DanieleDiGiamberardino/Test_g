// Portale di Aldemara: arco di pietra chiara con rune su piedistallo a gradini. `lit`: scoperto
export function waypoint(k, { lit } = {}) {
  const gem = lit ? '#7dd3fc' : '#5b6475';
  const trim = lit ? ['#ffe08a', '#b7791f'] : ['#9aa1ad', '#596070'];
  const stone = ['#dbe4ee', '#73829a'];
  return [
    lit ? k.halo(44, 44, 40, '#38bdf8') : '',
    k.cel('M8 78H80L86 90H2Z', ['#aab6c8', '#4a566c']),
    k.cel('M16 70H72L78 79H10Z', stone),
    // I due pilastri e l'arco a tutto sesto
    k.cel('M18 71V36Q18 8 44 6Q70 8 70 36V71H58V38Q58 22 44 21Q30 22 30 38V71Z', stone, { drop: 5 }),
    k.cel('M15 62H33V71H15Z', trim, { w: 2.4 }),
    k.cel('M55 62H73V71H55Z', trim, { w: 2.4 }),
    k.cel('M38 2L44 -2L50 2V22L44 25L38 22Z', trim, { w: 2.4 }),
    k.disc(44, 11, 4.2, gem, 2),
    k.line('M24 54l-2-5 4-3M23 38h5l-4-6M31 17l5-3-1-5M57 17l-5-3 1-5M65 38h-5l4-6M64 54l2-5-4-3', lit ? '#38bdf8' : '#6b7385', 2.4),
    lit ? k.spark(14, 22, 3) + k.spark(74, 30, 2.4) + k.spark(62, 6, 2) : '',
  ].join('');
}
