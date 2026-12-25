// Alberi a grafo: radice, poi per ogni ramo n1 → (n2a, n2b) → n3 → Keystone. Basta un genitore
export const TALENT_POINTS = { everyLevels: 3, max: 10 };
// Un ramo conta per il nome della build "ibrida" da questi punti in su
export const HYBRID_MIN_POINTS = 2;

// `kind` dice la meccanica (game/TalentEffects.js e TalentDefense.js), i parametri sono i numeri
export const node = (id, name, desc, kind, params = {}) => ({ id, name, desc, kind, ...params });
export const branch = (id, name, color, nodes) => ({ id, name, color, nodes });

const TIERS = [1, 2, 2, 3, 4];

export function buildTree(root, branches) {
  const nodes = [{ ...root, tier: 0, branch: null, parents: [] }];
  for (const b of branches) {
    const [n1, n2a, n2b, n3, key] = b.nodes;
    const parents = [[root.id], [n1.id], [n1.id], [n2a.id, n2b.id], [n3.id]];
    b.nodes.forEach((n, i) => {
      // `side`: -1 e +1 per i due nodi affiancati del secondo gradino
      nodes.push({ ...n, tier: TIERS[i], side: i === 1 ? -1 : i === 2 ? 1 : 0, branch: b.id, parents: parents[i], keystone: i === 4 });
    });
    Object.assign(b, { ids: [n1, n2a, n2b, n3, key].map((n) => n.id) });
  }
  return { nodes, branches, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}
