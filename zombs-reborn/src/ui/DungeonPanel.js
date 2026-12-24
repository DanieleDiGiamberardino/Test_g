import { $, setHtml, show } from './dom.js';
import { DUNGEON, DUNGEON_MODIFIERS, DUNGEON_REWARDS } from '../data/config.js';
import { getDungeonModifiers } from '../game/DungeonModifiers.js';
import { canEnterDungeon } from '../game/DungeonSystem.js';

let chosen = null; // null = il tier più alto disponibile

export function selectDungeonTier(tier) {
  chosen = tier;
}

export function renderDungeonPanel(game) {
  const el = $('dungeon-panel');
  const open = game.panel === 'dungeon';
  show(el, open);
  if (!open) {
    chosen = null;
    return;
  }
  const max = game.bestTier + 1;
  const tier = Math.max(1, Math.min(chosen ?? max, max));
  const can = canEnterDungeon(game, tier);
  const { level } = game.hero;
  const locked = level < DUNGEON.unlockLevel;

  setHtml(el, `${tier}|${max}|${can}|${level}|${game.worldSeed}|${Boolean(game.dungeon)}`, () => {
    const mods = getDungeonModifiers(game.worldSeed, tier)
      .map((id) => `<li><b>${DUNGEON_MODIFIERS[id].name}</b><span>${DUNGEON_MODIFIERS[id].desc}</span></li>`).join('');
    const enter = game.dungeon
      ? '<button class="game-btn btn-red" data-action="dquit">ABBANDONA</button>'
      : `<button class="game-btn btn-green" data-action="denter" data-arg="${tier}" ${can ? '' : 'disabled'}>${locked ? `SI SBLOCCA AL LV. ${DUNGEON.unlockLevel}` : 'ENTRA'}</button>`;
    const danger = level < DUNGEON.dangerBelow
      ? `<p class="danger-badge">PERICOLO — Lv. consigliato ${DUNGEON.dangerBelow}+</p>`
      : '';
    return `
      <header><h2>DUNGEON MITICI</h2><button class="close-btn" data-action="battle">✕</button></header>
      <div class="tier-picker">
        <button class="game-btn" data-action="dtier" data-arg="${tier - 1}" ${tier > 1 ? '' : 'disabled'}>◀</button>
        <strong>TIER ${tier}</strong>
        <button class="game-btn" data-action="dtier" data-arg="${tier + 1}" ${tier < max ? '' : 'disabled'}>▶</button>
      </div>
      ${danger}
      <p class="hint">Nemici Lv. ${DUNGEON.level} • ${DUNGEON.duration} secondi: elimina i gruppi e il Boss Mitico.</p>
      <ul class="modifier-list">${mods}</ul>
      <p class="hint">Premi: ${DUNGEON_REWARDS.gold(tier)} Oro • ${DUNGEON_REWARDS.fragments(tier)} ◆ • ${DUNGEON_REWARDS.xp(tier)} XP • ${DUNGEON_REWARDS.items} oggetti Rari o migliori (pezzo di Set ${Math.round(DUNGEON_REWARDS.setChance(tier) * 100)}%)</p>
      <p class="hint">Sconfitta o tempo scaduto: torni al villaggio senza perdere nulla.</p>
      ${enter}`;
  });
}
