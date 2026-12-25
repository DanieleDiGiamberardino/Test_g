import { BUFFS, TIER_GATES } from '../../data/config.js';
import { getTalentTree, getRank, pointsBelow, describe, getFreePoints } from '../../game/TalentSystem.js';

// Contenuto del tooltip di un nodo: grado, effetto attuale, prossimo grado, requisiti e buff
const buffNames = (effects) => [...new Set(effects.filter((e) => e.buff).map((e) => BUFFS[e.buff].name))];

function block(source, rank, max) {
  const names = buffNames(source.effects);
  const text = (r) => describe(source.desc, source.effects, r);
  const now = rank ? `<span>${text(rank)}</span>` : '';
  const next = rank < max
    ? `<span class="tip-next">${rank ? `Prossimo: ${describe(source.short, source.effects, rank)} → ${describe(source.short, source.effects, rank + 1)}<br>` : ''}${text(rank + 1)}</span>`
    : '';
  return `${now}${next}${names.length ? `<small>Buff: ${names.join(', ')}</small>` : ''}`;
}

export function talentTooltip(game, arg) {
  const [id, side] = arg.split(':');
  const tree = getTalentTree(game);
  const node = tree.byId[id];
  if (!node) return null;
  const source = node.choices ? node.choices[side] : node;
  const rank = getRank(game, id);
  const chosen = !node.choices || game.talents.choices[id] === side;
  const branch = tree.branches.find((b) => b.id === node.branch);
  const have = pointsBelow(tree, game.talents, node.branch, node.tier);
  const gate = TIER_GATES[node.tier];
  const needs = [
    gate ? `<small class="${have >= gate ? 'ok' : 'ko'}">${gate} punti nei gradini precedenti (hai ${have})</small>` : '',
    node.parents.length ? `<small class="${node.parents.some((p) => getRank(game, p)) ? 'ok' : 'ko'}">Richiede: ${node.parents.map((p) => tree.byId[p].name || 'la Scelta').join(' o ')}</small>` : '',
    node.choices ? `<small>${rank ? (chosen ? 'Scelta attiva' : 'Clic per passare a questa, senza altri punti') : 'Scelta esclusiva: 1 punto'}</small>` : '',
  ].join('');
  const hint = rank < node.max && !getFreePoints(game) ? '<small class="ko">Nessun punto libero</small>' : '';
  return `<div class="tip-box" style="--branch:${branch.color}">
    <strong>${source.name}${node.keystone ? ' — Keystone' : ''}</strong>
    <small>Grado ${rank}/${node.max}</small>
    ${block(source, chosen ? rank : 0, node.max)}
    ${needs}${hint}
  </div>`;
}
