// Stalla di Lightshire: stessa griglia delle stazioni (96×88, terra in y = 68), senza livelli
const WOOD = ['#a9713f', '#5e3718'];
const HAY = ['#f0cf6a', '#a87a22'];
const COAT = ['#b4713a', '#7a4520'];

const bale = (k, x, y) => k.cel(`M${x} ${y}H${x + 18}V${y + 12}H${x}Z`, HAY, { w: 2 }) + k.line(`M${x + 6} ${y}V${y + 12}M${x + 12} ${y}V${y + 12}`, '#8a5a10', 1.6);

export function stable(k) {
  return [
    k.cel('M12 34H84V74H12Z', ['#c08a55', '#7c4f28'], { w: 3 }),
    k.line('M24 36V72M72 36V72M14 48H24M72 48H82M14 61H24M72 61H82', '#5e3718', 1.6),
    // Vano aperto, con il cavallo che si affaccia
    k.path('M28 74V44Q48 32 68 44V74Z', '#1c1210', 2.4),
    k.path('M40 74L42 54Q38 46 45 42L49 36L53 41Q60 45 62 57Q62 62 56 61L52 55L54 74Z', '#3b2413', 2),
    k.cel('M42 74L44 55Q42 47 48 44Q55 44 59 56Q60 61 55 60L51 55L53 74Z', COAT, { w: 2 }),
    k.path('M46 45L47 38L51 43Z', COAT[1], 1.5),
    k.disc(52, 50, 1.4, '#14141c', 0),
    // Mezza porta
    k.cel('M28 62H68V75H28Z', WOOD, { w: 2.5 }),
    k.line('M30 64L66 73M66 64L30 73', '#5e3718', 2),
    k.cel('M4 38L18 14H78L92 38Q48 44 4 38Z', ['#8f3b2a', '#54201a'], { w: 3, drop: 5 }),
    k.line('M14 24H82M9 31H87M30 15L24 38M48 14V40M66 15L72 38', '#4a1a14', 1.6),
    // Insegna a ferro di cavallo
    k.disc(48, 25, 9, k.mat('wood'), 2),
    k.line('M44 29Q41 19 48 19Q55 19 52 29', '#e6c36a', 2.6),
    bale(k, 74, 64),
    bale(k, 2, 65),
  ].join('');
}
