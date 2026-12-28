// Taglie attive e Forziere della Gilda: usati dal Diario e dalla Bacheca del Campo
import { pct } from './dom.js';
import { BOUNTY_BY_ID, BOUNTY_RULES, CHESTS } from '../data/bounties.js';
import { bountyReward, isComplete, chestsReady, chestProgress } from '../game/BountySystem.js';
import { formatNumber } from '../core/format.js';

// Tutto ciò che cambia il disegno: per la firma di `setHtml`
export const bountySig = (game) => `${game.bounties.active.map((b) => `${b.id}:${b.progress}`)}|${game.bounties.points}|${game.bounties.chests}|${game.camp.stations.board}|${game.hero.level}`;

function row(game, entry) {
  const bounty = BOUNTY_BY_ID[entry.id];
  const { points, gold, sigils } = bountyReward(game, entry.id);
  const done = isComplete(entry);
  return `
    <li class="quest-row ${done ? 'active' : ''}">
      <div><strong>${bounty.title}</strong><span>${bounty.desc}</span></div>
      ${done ? `<button class="game-btn btn-green" data-action="claimb" data-arg="${entry.id}">RISCATTA</button>`
    : `<span class="quest-count">${Math.min(entry.progress, bounty.goal)}/${bounty.goal}</span>`}
      <small>+${points} Punti Taglia • ${formatNumber(gold)} Oro • ${sigils} Sigilli</small>
    </li>`;
}

export function chestHtml(game) {
  const ready = chestsReady(game);
  const value = chestProgress(game);
  return `
    <div class="guild-chest">
      <strong>Forziere della Gilda</strong> <b>${value}/${BOUNTY_RULES.chestEvery}</b>
      <div class="bar-track"><div class="bar-fill quest" style="width:${pct(value, BOUNTY_RULES.chestEvery)}"></div></div>
      ${ready ? `<p class="hint">Scegli una cassa${ready > 1 ? ` (${ready} pronte)` : ''}:</p>
      <div class="chest-choice">${CHESTS.map((c) => `<button class="game-btn" data-action="chest" data-arg="${c.id}"><b>${c.name}</b><small>${c.desc}</small></button>`).join('')}</div>` : ''}
    </div>`;
}

export const bountiesHtml = (game) => `${chestHtml(game)}<ul>${game.bounties.active.map((b) => row(game, b)).join('')}</ul>`;
