// Case e tende del villaggio: la misura viene dal dato. (10, 14) è l'angolo in alto a sinistra
import { shade } from '../bible.js';

export function house(k, { sw, sh, roof }) {
  const w = sw;
  const h = sh;
  const x = 10;
  const y = 14;
  const eave = y + h * 0.58;
  const tiles = [];
  for (let row = 1; row < 3; row++) {
    const ty = y + 10 + ((eave - y - 10) * row) / 3;
    tiles.push(k.line(`M${x + 8} ${ty}H${x + w - 8}`, shade(roof, -0.45), 2));
    for (let tx = x + 16 + (row % 2) * 9; tx < x + w - 8; tx += 18) tiles.push(k.line(`M${tx} ${ty}v${(eave - y - 10) / 3}`, shade(roof, -0.45), 1.4));
  }
  const win = (wx) => k.path(`M${wx} ${eave + 8}h18v16h-18z`, '#ffd76a', 2.5) + k.line(`M${wx + 9} ${eave + 8}v16M${wx} ${eave + 16}h18`, '#14141c', 1.8);
  return [
    // Camino
    k.cel(`M${x + w - 30} ${y - 8}h15v24h-15z`, ['#8d95a6', '#525a6b']),
    k.cel(`M${x + 6} ${eave - 4}H${x + w - 6}V${y + h}H${x + 6}Z`, ['#e8d6b0', '#a8906a'], { w: 3 }),
    k.line(`M${x + 8} ${eave + 2}V${y + h - 2}M${x + w - 8} ${eave + 2}V${y + h - 2}M${x + 8} ${y + h - 3}H${x + w - 8}`, '#7c4f28', 4),
    k.path(`M${x + w / 2 - 12} ${y + h}v-20q12 -10 24 0v20z`, k.mat('wood'), 2.5),
    k.disc(x + w / 2 + 6, y + h - 11, 2, k.mat('gold'), 1),
    win(x + 16),
    win(x + w - 34),
    k.cel(`M${x - 4} ${eave}L${x + 12} ${y + 4}Q${x + w / 2} ${y - 4} ${x + w - 12} ${y + 4}L${x + w + 4} ${eave}Q${x + w / 2} ${eave + 8} ${x - 4} ${eave}Z`, [roof, shade(roof, -0.35)], { w: 3, drop: 6 }),
    ...tiles,
    k.path(`M${x + 11} ${y + 1}h${w - 22}v7h${22 - w}z`, k.mat('wood'), 2),
  ].join('');
}

export function tent(k, { sw, sh, roof }) {
  const w = sw;
  const h = sh;
  const x = 10;
  const y = 14;
  const cx = x + w / 2;
  return [
    k.line(`M${cx} ${y}L${x - 6} ${y + h}M${cx} ${y}L${x + w + 6} ${y + h}`, '#8a6a43', 2),
    k.cel(`M${cx} ${y + 2}Q${x + w * 0.75} ${y + h * 0.5} ${x + w} ${y + h}H${x}Q${x + w * 0.25} ${y + h * 0.5} ${cx} ${y + 2}Z`, [roof, shade(roof, -0.4)], { w: 3, drop: 7 }),
    k.path(`M${cx} ${y + h * 0.34}L${cx + w * 0.17} ${y + h}H${cx - w * 0.17}Z`, '#120c0a', 2.2),
    k.cel(`M${cx} ${y + h * 0.34}L${cx - w * 0.17} ${y + h}L${cx - w * 0.3} ${y + h}Z`, [shade(roof, 0.2), shade(roof, -0.2)], { w: 2 }),
    k.line(`M${x + w * 0.22} ${y + h * 0.72}l8 6M${x + w * 0.74} ${y + h * 0.6}l-7 7`, shade(roof, -0.55), 2),
    k.line(`M${cx} ${y + 4}V${y - 8}`, '#14141c', 3.5),
    k.path(`M${cx + 1} ${y - 9}l15 4l-15 5z`, '#d0342c', 1.6),
  ].join('');
}
