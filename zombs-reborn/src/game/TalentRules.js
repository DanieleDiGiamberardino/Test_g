import { TIER_GATES, getTalentPointsForLevel } from '../data/config.js';

// Regole pure del grafo. Stato: { ranks: { idNodo: grado }, choices: { idNodo: 'a' | 'b' } }

export const createTalentState = () => ({ ranks: {}, choices: {} });

export const spentIn = (state) => Object.values(state.ranks).reduce((s, r) => s + r, 0);

// Punti del ramo nei gradini sotto `tier`
export function pointsBelow(tree, state, branchId, tier) {
  return tree.nodes.reduce((s, n) => (n.branch === branchId && n.tier < tier ? s + (state.ranks[n.id] || 0) : s), 0);
}

export const hasParent = (state, node) => !node.parents.length || node.parents.some((p) => state.ranks[p] >= 1);
export const gateMet = (tree, state, node) => pointsBelow(tree, state, node.branch, node.tier) >= TIER_GATES[node.tier];

// Ogni nodo attivo rispetta grado massimo, soglia del gradino, almeno un genitore e la scelta
export function isTreeStateValid(tree, state) {
  return Object.entries(state.ranks).every(([id, rank]) => {
    const node = tree.byId[id];
    if (!node || !Number.isInteger(rank) || rank < 1 || rank > node.max) return false;
    if (node.choices && !node.choices[state.choices[id]]) return false;
    return gateMet(tree, state, node) && hasParent(state, node);
  }) && Object.keys(state.choices).every((id) => tree.byId[id]?.choices && state.ranks[id] >= 1);
}

function withoutRank(state, id) {
  const ranks = { ...state.ranks, [id]: state.ranks[id] - 1 };
  const choices = { ...state.choices };
  if (ranks[id] <= 0) {
    delete ranks[id];
    delete choices[id];
  }
  return { ranks, choices };
}

export const canRefundNode = (tree, state, id) => (state.ranks[id] || 0) > 0 && isTreeStateValid(tree, withoutRank(state, id));
export const refundedState = withoutRank;

// Salvataggi alterati o vecchi (talenti booleani): resta solo ciò che è raggiungibile e pagato
export function sanitizeTree(tree, data, level) {
  const state = createTalentState();
  let points = getTalentPointsForLevel(level);
  // I nodi di un ramo sono in ordine di gradino: i genitori precedono i figli
  for (const node of tree.nodes) {
    const wanted = data?.ranks?.[node.id];
    if (!Number.isInteger(wanted) || wanted < 1 || points <= 0) continue;
    const side = data.choices?.[node.id];
    if (node.choices && !node.choices[side]) continue;
    if (!gateMet(tree, state, node) || !hasParent(state, node)) continue;
    state.ranks[node.id] = Math.min(wanted, node.max, points);
    if (node.choices) state.choices[node.id] = side;
    points -= state.ranks[node.id];
  }
  return state;
}

function scale(values, rank) {
  return Object.fromEntries(Object.entries(values || {}).map(([k, v]) => [k, Math.round(v * rank * 1e6) / 1e6]));
}

// Effetto con i numeri di quel grado
export function resolveEffect({ per, mods, ...effect }, rank) {
  const scaled = scale(per, rank);
  // Durata extra del Cerchio: il moltiplicatore è 1 + la quota
  if (scaled.extend !== undefined) scaled.mult = 1 + scaled.extend;
  return { ...effect, ...scaled, ...(mods ? { mods: scale(mods, rank) } : {}) };
}

// Testo di un nodo (o di una metà della scelta) a un certo grado
export function describe(template, effects, rank) {
  const values = {};
  for (const effect of effects) {
    const { mods, ...rest } = resolveEffect(effect, rank);
    Object.assign(values, rest, mods);
  }
  return template.replace(/\{(\w+)(%?)\}/g, (_, key, percent) => {
    const v = percent ? values[key] * 100 : values[key];
    return `${Math.round(v * 100) / 100}${percent}`.replace('.', ',');
  });
}
