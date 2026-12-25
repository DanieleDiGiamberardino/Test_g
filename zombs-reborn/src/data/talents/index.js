// Alberi a specializzazione: 3 rami indipendenti da 9 nodi, 2 colonne × 5 gradini.
// Ordine dei nodi di un ramo: 1a, 1b, 2a, 2b, Scelta, 3b, 4a, 4b, Keystone

export const TIER_GATES = [0, 0, 5, 10, 15, 20]; // indice = gradino
export const HYBRID_MIN_POINTS = 5;
export const BRANCH_MAX_POINTS = 25;

// Un punto su ogni livello pari fino al 30, poi altri 15 fino all'80
export function getTalentPointsForLevel(level) {
  if (level < 2) return 0;
  if (level <= 30) return Math.floor(level / 2);
  return 15 + Math.floor(((level - 30) * 15) / 50);
}

// Posizione di ogni nodo: gradino, colonna, gradi massimi e genitori (ne basta uno)
const LAYOUT = [
  { key: '1a', tier: 1, col: 0, max: 4, parents: [] },
  { key: '1b', tier: 1, col: 1, max: 4, parents: [] },
  { key: '2a', tier: 2, col: 0, max: 3, parents: ['1a'] },
  { key: '2b', tier: 2, col: 1, max: 3, parents: ['1b'] },
  { key: '3a', tier: 3, col: 0, max: 1, parents: ['2a', '2b'] },
  { key: '3b', tier: 3, col: 1, max: 3, parents: ['2a', '2b'] },
  { key: '4a', tier: 4, col: 0, max: 3, parents: ['3a'] },
  { key: '4b', tier: 4, col: 1, max: 3, parents: ['3b'] },
  { key: 'key', tier: 5, col: 0, max: 1, parents: ['4a', '4b'] },
];

// `short` e `desc` sono modelli: {chiave%} e {chiave} si riempiono con i numeri del grado
export function node(name, icon, short, desc, ...effects) {
  return { name, icon, short, desc, effects };
}
export function choice(a, b) {
  return { choices: { a, b } };
}
// Numeri per grado in `per` (e in `mods` dei proc); il resto è fisso
export function fx(kind, data = {}) {
  return { kind, ...data };
}
export function stat(per) {
  return { kind: 'stat', per };
}
export function proc(on, act, data = {}) {
  return { kind: 'proc', on, act, ...data };
}
export function branch(id, name, color, nodes) {
  return { id, name, color, nodes };
}

export function buildTree(branches) {
  const nodes = branches.flatMap((b) => {
    const list = b.nodes.map((n, i) => {
      const { key, parents, ...spot } = LAYOUT[i];
      return { ...n, ...spot, id: `${b.id}_${key}`, branch: b.id, parents: parents.map((p) => `${b.id}_${p}`), keystone: key === 'key' };
    });
    b.ids = list.map((n) => n.id);
    return list;
  });
  return { nodes, branches, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}
