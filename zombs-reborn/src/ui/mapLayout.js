// Disposizione delle etichette senza sovrapposizioni (coordinate in pixel, centri)
export const LAYOUT_SIZE = 500;

export const boxesOverlap = (a, b) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;

export const labelSize = (text) => ({ w: Math.round(text.length * 6.8) + 16, h: 20 });

// Posizioni attorno all'ancora, dalla più vicina: sopra/sotto, di fianco, poi più lontano
function candidates(box) {
  const side = box.w / 2 + 10;
  const list = [];
  for (let row = 0; row <= 8; row++) {
    for (const dx of [0, -side, side, -box.w, box.w]) {
      for (const dir of row ? [-1, 1] : [1]) list.push({ dx, dy: dir * row * box.h });
    }
  }
  const cost = (c) => Math.hypot(c.dx, c.dy * 1.5);
  return list.sort((a, b) => cost(a) - cost(b));
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// `items` in ordine di priorità; `obstacles` sono riquadri fissi (le icone)
export function layoutLabels(items, obstacles = [], size = LAYOUT_SIZE) {
  const placed = [...obstacles];
  return items.map((item) => {
    const at = ({ dx, dy }) => ({
      ...item,
      x: clamp(item.x + dx, item.w / 2, size - item.w / 2),
      y: clamp(item.y + dy, item.h / 2, size - item.h / 2),
    });
    let box = null;
    for (const c of candidates(item)) {
      const next = at(c);
      if (!placed.some((p) => boxesOverlap(next, p))) { box = next; break; }
    }
    box ||= at({ dx: 0, dy: 0 });
    placed.push(box);
    return box;
  });
}
