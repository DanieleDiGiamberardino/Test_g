// Punto unico per l'aspetto di eroi, nemici e ostacoli. Le chiavi sono 'hero/<classe>', 'mob/<forma>' e
// 'node/<tipo>'. Ogni renderer registra i suoi disegni vettoriali: uno sprite li sostituisce con la
// stessa firma, senza toccare la simulazione.
//   hero/*: (ctx, look)                              spazio locale, l'eroe guarda verso +x
//   mob/*:  (ctx, r, mob, color, accent, step)       spazio locale, il nemico guarda verso +x
//   node/*: (ctx, node, theme)                       spazio locale, centrato sull'ostacolo
const sprites = new Map();

export function registerSprite(key, draw) {
  sprites.set(key, draw);
}

export function registerSprites(prefix, table) {
  for (const [id, draw] of Object.entries(table)) registerSprite(`${prefix}/${id}`, draw);
}

export const getSprite = (key) => sprites.get(key) || null;
