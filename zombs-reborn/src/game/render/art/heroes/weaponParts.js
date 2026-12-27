// Parti comuni delle armi: metallo, ornamenti di fascia e gemma con l'accento del Set
import { tint } from '../bible.js';
import { setColors, setLight, RUNE } from './palette.js';

export const metal = (o, fallback) => tint(o.weapon, fallback);
export const gemOf = (o, fallback) => (o.accent ? setColors(o.accent) : tint(o.weapon, fallback));

// Fascia 1 borchie, 2 ghiera dorata, 3 rune lungo l'arma, 4 ali di drago alla guardia
export function ornaments(k, o, { guard, runes, pommel }) {
  const band = o.wband || 0;
  const [gx, gy] = guard;
  return [
    ...(band >= 1 ? [k.disc(gx, gy - 4, 1.4, k.mat('steel'), 0.8), k.disc(gx, gy + 4, 1.4, k.mat('steel'), 0.8)] : []),
    ...(band >= 2 && pommel ? [k.disc(pommel[0], pommel[1], 2.4, k.mat('gold'), 1.4)] : []),
    ...(band >= 3 ? runes.map(([x, y]) => k.spark(x, y, 2.2, RUNE)) : []),
    ...(band >= 4 ? [
      k.path(`M${gx} ${gy - 4}L${gx - 7} ${gy - 9}L${gx - 1} ${gy - 8}L${gx + 3} ${gy - 10}L${gx + 3} ${gy - 3}Z`, k.mat('gold'), 1.2),
      k.path(`M${gx} ${gy + 4}L${gx - 7} ${gy + 9}L${gx - 1} ${gy + 8}L${gx + 3} ${gy + 10}L${gx + 3} ${gy + 3}Z`, k.mat('gold'), 1.2),
    ] : []),
    ...(o.accent ? [k.halo(gx, gy, 6, setLight(o.accent)), k.disc(gx, gy, 2.4, setColors(o.accent)[0], 1)] : []),
  ];
}
